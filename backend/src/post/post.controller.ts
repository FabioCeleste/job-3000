import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostStatusDto, PostStatus } from './dto/update-post-status.dto';

@ApiTags('Posts')
@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo post' })
  @ApiBody({ type: CreatePostDto })
  @ApiCreatedResponse({
    type: CreatePostDto,
    description: 'Post criado com sucesso',
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  create(@Body() createPostDto: CreatePostDto) {
    return this.postService.create(createPostDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os posts' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Quantidade de resultados por página (default: 10)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 0,
    description: 'Número da página (default: 0, start from 0)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filtrar por status (opcional)',
  })
  @ApiQuery({
    name: 'author',
    required: false,
    description: 'Filter by author (opcional)',
  })
  @ApiOkResponse({
    description: 'Lista de posts com paginação',
    schema: {
      properties: {
        data: { type: 'array' },
        page: { type: 'number' },
        limit: { type: 'number' },
        total: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  async findAll(
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('status') status?: string,
    @Query('author') author?: string,
  ) {
    const pagination = {
      limit: parseInt(limit as string) || 10,
      page: parseInt(page as string) || 0,
    };

    let result: any = await this.postService.findAll();

    if (status) {
      result = this.postService.filterByStatus(result, status);
    }

    if (author) {
      result = await this.postService.getAuthorPosts(author);
    }

    return this.postService.paginate(result, pagination);
  }

  @Get('count-by-status')
  @ApiOperation({ summary: 'Contagem de posts por status' })
  @ApiOkResponse({ description: 'Contagem por status' })
  countByStatus() {
    return this.postService.countByStatus();
  }

  @Get('search')
  @ApiOperation({ summary: 'Buscar posts com filtro de texto' })
  @ApiQuery({ name: 'query', required: true, description: 'Termo de busca' })
  @ApiOkResponse({ description: 'Posts encontrados' })
  search(@Query('query') query: string) {
    if (!query.trim()) {
      return this.postService.search('');
    }
    return this.postService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter post por ID' })
  @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID do post' })
  @ApiOkResponse({ description: 'Post encontrado' })
  @ApiNotFoundResponse({ description: 'Post não encontrado' })
  findOne(@Param('id') id: string) {
    const post = this.postService.findOne(parseInt(id));
    return post;
  }

  @Get('by-post-id/:postId')
  @ApiOperation({ summary: 'Obter post por postId original (ex: LinkedIn)' })
  @ApiParam({
    name: 'postId',
    type: String,
    example: '7845612300',
    description: 'PostID original da postagem',
  })
  @ApiOkResponse({ description: 'Post encontrado' })
  @ApiNotFoundResponse({ description: 'Post não encontrado' })
  getByPostId(@Param('postId') postId: string) {
    const post = this.postService.getByPostId(postId);
    return post;
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Atualizar status do post' })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID do post a atualizar',
  })
  @ApiBody({ type: UpdatePostStatusDto })
  @ApiOkResponse({ description: 'Post atualizado' })
  @ApiNotFoundResponse({ description: 'Post não encontrado' })
  updateStatus(
    @Param('id') id: string,
    @Body() updatePostStatusDto: UpdatePostStatusDto,
  ) {
    return this.postService.update(parseInt(id), updatePostStatusDto);
  }

  @Put(':id/reject/:reason')
  @ApiOperation({ summary: 'Rejeitar post com razão' })
  @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID do post' })
  @ApiParam({
    name: 'reason',
    type: String,
    example: 'Not a React position',
    description: 'Razão da rejeição',
  })
  @ApiOkResponse({ description: 'Post rejeitado' })
  rejectPost(@Param('id') id: string, @Param('reason') reason: string) {
    const post = this.postService.update(parseInt(id), {
      status: PostStatus.REJECTED,
      decisionReason: reason,
    });
    return post;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir post' })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID do post a excluir',
  })
  @ApiOkResponse({ description: 'Post excluído' })
  @ApiNotFoundResponse({ description: 'Post não encontrado' })
  async remove(@Param('id') id: string) {
    await this.postService.remove(parseInt(id));
    return { message: `Post com ID ${id} deletado` };
  }

  @Get(':id/jobs')
  @ApiOperation({ summary: 'Obter jobs vinculados ao post' })
  @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID do post' })
  @ApiOkResponse({ description: 'Listagem de jobs vinculados' })
  @ApiNotFoundResponse({ description: 'Post não encontrado' })
  async getJobsByPostId(@Param('id') id: string) {
    const post = await this.postService.findOne(+id);
    if (!post) {
      throw new NotFoundException(`Post com ID ${id} não encontrado`);
    }

    return post.jobs || [];
  }

  @Get('recent')
  @ApiOperation({ summary: 'Obter posts recentes' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Limite de resultados (default: 10)',
  })
  @ApiOkResponse({ description: 'Posts recentes' })
  async getRecentPosts(@Query('limit') limit?: string) {
    const lim = parseInt(limit || '10');
    const jobs = await this.postService.findAll();
    return jobs.slice(0, lim); // MOCK
  }
}
