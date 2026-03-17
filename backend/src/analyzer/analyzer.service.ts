import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AnalyzePostDto {
  content: string;
}

export interface AiAnalysisResult {
  status: 'APPROVED' | 'REJECTED';
  decisionReason?: string;
  contactInfo?: {
    email?: string;
    link?: string;
    phone?: string;
    type?: 'EMAIL' | 'LINK' | 'PHONE';
  };
}

interface RawAiResponse {
  status: string;
  reason?: string;
  contactInfo?: {
    email?: string;
    link?: string;
    phone?: string;
  };
}

@Injectable()
export class AiAnalyzerService {
  constructor(private readonly prisma: PrismaService) {}

  private buildAnalysisPrompt(postContent: any): string {
    return `Analyze this LinkedIn post for job opportunities.

Post Content:
${postContent.trim()}

=== CRITÉRIOS DE APROVAÇÃO (TODOS devem ser atendidos) ===
1. O cargo deve ser React ou Fullstack (React + Node.js)
2. O local de trabalho deve ser Remoto — aprovar também se nenhum local for mencionado
3. A experiência requerida deve ser de 6 anos ou menos — aprovar também se nenhum tempo de experiência for mencionado


=== INSTRUÇÕES ===
1. Leia o post cuidadosamente
2. Verifique se é um anúncio de vaga de emprego
3. Avalie contra todos os 3 critérios de aprovação acima
4. Extraja informações de contato (email, link, número de telefone)
5. Retorne JSON com sua decisão

RETORNE APENAS JSON VÁLIDO neste formato:
{
  "status": "APPROVED" ou "REJECTED",
  "reason": "Explicação curta da decisão (máx 2 linhas) em completamente em português",
  "contactInfo": {
    "email": "email@example.com (se houver)",
    "link": "https://...",
    "phone": "+1234567890"
  }
}

Para posts REJECTED, a reason deve explicar quais critérios não foram atendidos.
Para posts APPROVED, confirme que todos os critérios foram atendidos.
RESPONDA EM PORTUGUÊS (pt-BR).`;
  }

  async analyzePost(postContent: string): Promise<AiAnalysisResult> {
    return this.analyzePostById(null, postContent);
  }

  async analyzePostById(
    postId?: number | null,
    postContent?: string,
  ): Promise<AiAnalysisResult> {
    if (!postId && !postContent) {
      throw new NotFoundException('postId and content are required');
    }

    // Use provided content or fetch from database if only postId is given
    let contentToAnalyze = postContent;
    if (!contentToAnalyze && postId != null) {
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
      });

      if (!post) {
        throw new NotFoundException(`Post with ID ${postId} not found`);
      }
      contentToAnalyze = post.content;
    }

    try {
      // Build prompt with post content and approval criteria
      const prompt = this.buildAnalysisPrompt(contentToAnalyze);

      // Call Ollama API
      const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
      const response = await fetch(`${ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'qwen3.5:2b',
          prompt: prompt,
          stream: false,
          temperature: 0.2, // Low temperature for more consistent results
          system: null,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();
      const rawResponse: RawAiResponse = JSON.parse(data.response);

      // Validate and process the AI response
      if (
        !rawResponse.status ||
        !['APPROVED', 'REJECTED'].includes(rawResponse.status)
      ) {
        console.warn('Invalid status from Ollama, falling back to REJECTED');
        return this.handleInvalidResponse(rawResponse);
      }

      // Update post status in database only if postId is provided
      if (postId != null) {
        const updateData: {
          status: 'APPROVED' | 'REJECTED';
          decisionReason: string;
        } = {
          status: rawResponse.status as 'APPROVED' | 'REJECTED',
          decisionReason: this.summarizeDecision(
            rawResponse.reason,
            rawResponse.status,
          ),
        };

        await this.prisma.post.update({
          where: { id: postId },
          data: updateData,
        });

        // Create JOB record if approved
        if (rawResponse.status === 'APPROVED') {
          await this.createJobForPost(postId, rawResponse.contactInfo);
        }
      }

      return {
        status: rawResponse.status as 'APPROVED' | 'REJECTED',
        decisionReason: rawResponse.reason,
        contactInfo: rawResponse.contactInfo,
      };
    } catch (error) {
      console.error('Error analyzing post:', error);
      throw new Error('Failed to analyze post with AI');
    }
  }

  private summarizeDecision(
    reason?: string,
    status: string = 'REJECTED',
  ): string {
    if (status === 'APPROVED') {
      return 'Post meets all approval criteria: React/Fullstack position, Remote work';
    } else {
      return `Post rejected: ${reason || 'Failed to meet approval criteria'}`;
    }
  }
  private handleInvalidResponse(rawResponse: RawAiResponse): AiAnalysisResult {
    // Fallback logic for invalid responses
    const reason =
      rawResponse.reason || 'Could not determine status from AI response';
    return {
      status: 'REJECTED',
      decisionReason: `AI Error: ${reason}`,
      contactInfo: rawResponse.contactInfo,
    };
  }

  private async createJobForPost(
    postId: number,
    contactInfo?: {
      email?: string;
      link?: string;
      phone?: string;
    },
  ) {
    if (!contactInfo) return;

    await this.prisma.job.create({
      data: {
        postId,
        type: 'EMAIL',
        stage: 'DRAFT',
        email: contactInfo.email,
        link: contactInfo.link,
        number: contactInfo.phone,
      },
    });
  }
}
