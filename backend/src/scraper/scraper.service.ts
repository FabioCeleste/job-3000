import { Injectable, OnModuleDestroy } from '@nestjs/common';
import puppeteer, { Browser, Page } from 'puppeteer-core';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AiAnalyzerService } from '../analyzer/analyzer.service';
import { ScraperStatus, SavedPost } from './types/index';

const linkedinUrl = "https://www.linkedin.com/search/results/content/?keywords=react%20vagas&origin=FACETED_SEARCH&sortBy=%5B%22date_posted%22%5D"

@Injectable()
export class ScraperService implements OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(
    private config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly aiAnalyzer: AiAnalyzerService,
  ) { }

  private async getBrowser(): Promise<Browser> {
    if (this.browser) return this.browser;
    this.browser = await puppeteer.connect({
      browserURL: this.config.get<string>('CHROME_CDP_URL', 'http://127.0.0.1:9222'),
      defaultViewport: null,
    });
    return this.browser;
  }

  async processPosts(): Promise<void> {
    console.log('[processPosts] Iniciando análise de posts pendentes...');

    // Buscar todos os posts com status AWAITING_ANALYSIS
    const pendingPosts = await this.prisma.post.findMany({
      where: { status: 'AWAITING_ANALYSIS' },
      orderBy: { createdAt: 'asc' }, // Processar na ordem de chegada
    });

    if (pendingPosts.length === 0) {
      console.log('[processPosts] Nenhum post pendente para analisar.');
      return;
    }

    console.log(`[processPosts] ${pendingPosts.length} post(s) pendente(s) encontrados.`);

    // Analisar cada post
    for (const post of pendingPosts) {
      try {
        console.log(`\n[processPosts] Processando post ID: ${post.id}, Autor: "${post.author}"`);

        // Analisar o post usando o serviço de análise do AiAnalyzerService
        const analysisResult = await this.aiAnalyzer.analyzePostById(post.id, post.content);

        console.log(
          `[processPosts] ✅ Post #${post.id} - Status: ${analysisResult.status}`,
        );
        console.log(
          `[processPosts]   Razão: ${analysisResult.decisionReason?.substring(0, 100)}...`,
        );

        if (analysisResult.contactInfo?.email) {
          console.log(
            `[processPosts]   Email encontrado: ${analysisResult.contactInfo.email}`,
          );
        }
        if (analysisResult.contactInfo?.link) {
          console.log(
            `[processPosts]   Link encontrado: ${analysisResult.contactInfo.link}`,
          );
        }
        if (analysisResult.contactInfo?.phone) {
          console.log(
            `[processPosts]   Telefone encontrado: ${analysisResult.contactInfo.phone}`,
          );
        }

      } catch (error) {
        console.error(
          `[processPosts] ❌ Erro ao analisar post ID ${post.id}:`,
          error instanceof Error ? error.message : String(error),
        );
        // Opcional: Atualizar o status para REJECTED em caso de erro persistente
        try {
          await this.prisma.post.update({
            where: { id: post.id },
            data: {
              status: 'REJECTED',
              decisionReason: `Analysis error: ${error instanceof Error ? error.message : String(error)}`,
            },
          });
        } catch (updateError) {
          console.error('[processPosts] Failed to update post status on error:', updateError);
        }
      }
    }

    console.log('[processPosts] Análise de todos os posts concluída.');
  }

  private async scrapeAllPosts(
    page: Page,
  ): Promise<SavedPost[]> {
    const TARGET = 30;
    const posts: SavedPost[] = [];
    const seenContents = new Set<string>();


    // Aguarda o primeiro listitem carregar
    await page.waitForSelector('[role="listitem"]', { timeout: 15000 });


    let stallCount = 0;
    const MAX_STALL = 15;


    while (posts.length < TARGET && stallCount < MAX_STALL) {


      // ── Processa todos os listitems já no DOM ──
      const totalItems = await page.evaluate(
        () => document.querySelectorAll('[role="listitem"]').length,
      );


      console.log(`[scrapeAllPosts] ${totalItems} listitems no DOM | ${posts.length}/${TARGET} posts`);


      for (let i = 0; i < totalItems && posts.length < TARGET; i++) {
        // Clica no botão "…mais" via span interno (o botão tem pointer-events:none no wrapper,
        // mas o <span style="pointer-events: auto"> interno funciona)
        await page.evaluate((idx: number) => {
          const items = document.querySelectorAll('[role="listitem"]');
          const item = items[idx];
          if (!item) return;


          // O botão real: data-testid="expandable-text-button"
          // O span interno tem pointer-events: auto
          const btn = item.querySelector(
            '[data-testid="expandable-text-button"]',
          ) as any;


          if (btn) {
            // Clica no span interno com pointer-events: auto
            const innerSpan = btn.querySelector('span[style*="pointer-events: auto"]') as any;
            if (innerSpan) {
              innerSpan.click();
            } else {
              // Força o click direto no botão ignorando pointer-events
              btn.style.pointerEvents = 'auto';
              btn.click();
            }
          }
        }, i);


        await new Promise((r) => setTimeout(r, 300));


        const postData = await page.evaluate((idx: number) => {
          const items = document.querySelectorAll('[role="listitem"]');
          const item = items[idx];
          if (!item) return null;


          // ── Autor ──
          let author = 'Autor desconhecido';


          const actorLink = item.querySelector('a[data-view-name="feed-actor-image"]');
          if (actorLink) {
            // 1. aria-label na <figure> interna (caso mais comum)
            const figure = actorLink.querySelector('figure[aria-label]');
            if (figure) {
              author = figure.getAttribute('aria-label')
                ?.replace(/^Ver (perfil|empresa|grupo) de /i, '')
                .trim() ?? '';
            }


            // 2. Fallback: aria-label no próprio <a> (alguns casos)
            if (!author || author === 'Autor desconhecido') {
              const label = actorLink.getAttribute('aria-label') ?? '';
              if (label) {
                author = label.replace(/^Ver (perfil|empresa|grupo) de /i, '').trim();
              }
            }
          }
          if (!author || author === 'Autor desconhecido') {
            // O bloco de texto fica num <a> irmão do feed-actor-image
            const nameEl = item.querySelector(
              'a[data-view-name="feed-actor-image"] ~ div p:first-child'
            );
            // Filtra o span visually-hidden "Publicação no feed"
            if (nameEl) {
              const spans = nameEl.querySelectorAll('span[aria-hidden="true"]');
              const visibleSpan = Array.from(spans).find(
                (s: any) => s.textContent?.trim()
              ) as HTMLSpanElement | undefined;
              if (visibleSpan?.textContent) {
                author = visibleSpan.textContent.trim();
              } else if (nameEl.textContent) {
                author = nameEl.textContent.trim();
              }
            }
          }


          // ── Conteúdo ──
          // data-view-name="feed-commentary" é o seletor real no DOM atual
          const commentary = item.querySelector('[data-view-name="feed-commentary"]');
          // O texto expandido fica em data-testid="expandable-text-box"
          const textBox = item.querySelector('[data-testid="expandable-text-box"]');


          let content = '';
          if (textBox?.textContent) {
            content = textBox.textContent.trim();
          } else if (commentary?.textContent) {
            content = commentary.textContent.trim();
          }


          if (!content || content.length < 10) return null;


          return { author, content };
        }, i);


        if (postData && !seenContents.has(postData.content)) {
          seenContents.add(postData.content);


          // Salva no banco de dados
          const savedPost: any = await this.prisma.post.create({
            data: {
              author: postData.author,
              content: postData.content,
              status: 'AWAITING_ANALYSIS',
              postId: "",
              postUrl: ""
            },
          });


          posts.push(savedPost);
          console.log(
            `[scrapePost #${i}] ✅ "${postData.author}" | ${postData.content.length} chars | total: ${posts.length}/${TARGET}`,
          );
        }
      }


      if (posts.length >= TARGET) break;


      // ── Scroll gradual para ativar o IntersectionObserver do LinkedIn ──
      console.log('[scrapeAllPosts] Fazendo scroll para carregar mais...');


      const prevHeight = await page.evaluate(() => document.body.scrollHeight);


      // Scroll em passos — necessário para o React detectar via IntersectionObserver
      await page.evaluate(async () => {
        await new Promise<void>((resolve) => {
          const step = 400;
          const interval = setInterval(() => {
            window.scrollBy(0, step);
            if (window.scrollY + window.innerHeight >= document.body.scrollHeight - 100) {
              clearInterval(interval);
              resolve();
            }
          }, 150);
          // Segurança: encerra após 8s
          setTimeout(() => { clearInterval(interval); resolve(); }, 8000);
        });
      });


      // Aguarda o DOM crescer (novo conteúdo sendo injetado)
      await new Promise((r) => setTimeout(r, 3000));


      const newHeight = await page.evaluate(() => document.body.scrollHeight);
      console.log(`[scrapeAllPosts] Altura: ${prevHeight} → ${newHeight}`);


      if (newHeight === prevHeight) {
        stallCount++;
        console.warn(`[scrapeAllPosts] ⚠️ DOM não cresceu (stall ${stallCount}/${MAX_STALL})`);
      } else {
        stallCount = 0;
      }
    }


    console.log(`[scrapeAllPosts] Finalizado com ${posts.length} posts.`);
    return posts.slice(0, TARGET);
  }


  async triggerScrapping(): Promise<ScraperStatus> {
    try {
      console.log('[getStatus] Iniciando...');


      const browser = await this.getBrowser();
      const pages = await browser.pages();
      console.log(`[getStatus] ${pages.length} página(s) abertas.`);


      const activePage: Page = pages[pages.length - 1] ?? pages[0];


      if (!activePage) {
        return { status: 'open', connectedAt: new Date().toISOString() };
      }


      console.log(`[getStatus] Navegando para: ${linkedinUrl}`);
      try {
        await activePage.goto(linkedinUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      } catch {
        // Timeout de 15s atingido — continua mesmo assim
        console.log('[getStatus] Timeout de 15s atingido, continuando...');
      }
      console.log('[getStatus] Página carregada.');


      const [currentUrl, pageTitle] = await Promise.all([
        Promise.resolve(activePage.url()),
        activePage.title(),
      ]);
      console.log(`[getStatus] URL: ${currentUrl}`);
      console.log(`[getStatus] Título: ${pageTitle}`);


      const scrapedPosts = await this.scrapeAllPosts(activePage);
      console.log(`\\\\\\\\n[getStatus] ✅ Scraping completo — ${scrapedPosts.length} posts extraídos e salvos no banco.`);


      // Retorna os dados salvos no banco
      const savedPosts = await this.prisma.post.findMany({
        take: 100,
        orderBy: { createdAt: 'desc' },
      });


      const postsData = scrapedPosts.map((post, idx) => {
        const dbPost = savedPosts[idx];
        return {
          id: dbPost.id,
          index: post.index,
          author: dbPost.author,
          content: dbPost.content,
          createdAt: dbPost.createdAt,
          status: dbPost.status,
          decisionReason: dbPost.decisionReason,
        };
      });


      return {
        status: 'open',
        currentUrl,
        pageTitle,
        posts: postsData,
        connectedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[getStatus] ❌ Erro:', error instanceof Error ? error.message : String(error));
      this.browser = null;
      return {
        status: 'closed',
        error: error instanceof Error ? error.message : 'Chrome não acessível na porta CDP',
      };
    }
  }

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.disconnect();
      this.browser = null;
    }
  }
}
