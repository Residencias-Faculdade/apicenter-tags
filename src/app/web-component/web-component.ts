import { Component, OnDestroy, OnInit, ViewEncapsulation, signal } from '@angular/core';
import { Operacao, Tag } from '../features/crud-tags/Types';
import { TagsForm } from '../features/crud-tags/components/tags-form/tags-form';
import { TagsList } from '../features/crud-tags/components/tags-list/tags-list';
import { TagsService } from '../features/crud-tags/services/tags-service';

type GatewayTagApplied = {
  gatewayId: number;
  gatewayName: string;
  tagName: string;
};

type MemberTagApplied = {
  memberId: number;
  memberEmail: string;
  tagName: string;
};

// Contrato de comunicação com os micro frontends apicenter-gateway e member-manager (veja README)
const TAG_SELECTED_EVENT = 'apicenter:tag-selected';
const GATEWAY_APPLIED_EVENT = 'apicenter:gateway-tag-applied';
const MEMBER_APPLIED_EVENT = 'apicenter:member-tag-applied';
const SELECTED_TAG_STORAGE_KEY = 'apicenter:selectedTag';

@Component({
  selector: 'app-web-component',
  imports: [TagsForm, TagsList],
  templateUrl: './web-component.html',
  styleUrl: './web-component.css',
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class WebComponent implements OnInit, OnDestroy {
  pagina = signal<'LIST' | 'FORM'>('LIST');
  carregando = signal(false);
  erro = signal<string | null>(null);
  tagSelecionada = signal<Tag | null>(null);
  mensagemGateway = signal<string | null>(null);

  tagEmEdicao: Tag = {
    id: '',
    name: '',
    description: '',
    type: 'frontend',
  };
  exibicao: 'CRIAR' | 'EDITAR' = 'CRIAR';
  tags = signal<Tag[]>([]);

  private readonly onGatewayTagApplied = (evento: Event): void => {
    const detalhe = (evento as CustomEvent<GatewayTagApplied>).detail;

    if (!detalhe?.tagName) {
      return;
    }

    this.mensagemGateway.set(
      `A tag "${detalhe.tagName}" foi vinculada ao gateway "${detalhe.gatewayName}".`,
    );
  };

  private readonly onMemberTagApplied = (evento: Event): void => {
    const detalhe = (evento as CustomEvent<MemberTagApplied>).detail;

    if (!detalhe?.tagName) {
      return;
    }

    this.mensagemGateway.set(
      `A tag "${detalhe.tagName}" foi vinculada ao membro "${detalhe.memberEmail}".`,
    );
  };

  constructor(private tagsService: TagsService) {
    window.addEventListener(GATEWAY_APPLIED_EVENT, this.onGatewayTagApplied);
    window.addEventListener(MEMBER_APPLIED_EVENT, this.onMemberTagApplied);
  }

  ngOnDestroy(): void {
    window.removeEventListener(GATEWAY_APPLIED_EVENT, this.onGatewayTagApplied);
    window.removeEventListener(MEMBER_APPLIED_EVENT, this.onMemberTagApplied);
  }

  ngOnInit(): void {
    this.restaurarTagSelecionada();
    this.carregarTags();
  }

  criarTag(tag: Tag): void {
    this.erro.set(null);

    if (this.tags().some((atual) => normalizarNome(atual.name) === normalizarNome(tag.name))) {
      this.erro.set(`Já existe uma tag com o nome "${tag.name}".`);
      return;
    }

    const novaTag: Tag = { ...tag, id: this.proximoIdNumerico() };

    this.tagsService.criarTag(novaTag).subscribe({
      next: (criada) =>
        this.tags.update((tags) =>
          [...tags, criada].sort((a, b) => Number(a.id) - Number(b.id)),
        ),
      error: (erro: unknown) => this.registrarErro('Não foi possível criar a tag.', erro),
    });
  }

  editarTag(tag: Tag): void {
    this.erro.set(null);
    this.tagsService.editarTag(tag).subscribe({
      next: () =>
        this.tags.update((tags) => tags.map((atual) => (atual.id === tag.id ? { ...tag } : atual))),
      error: (erro: unknown) => this.registrarErro('Não foi possível editar a tag.', erro),
    });
  }

  onCriacaoSolicitada(): void {
    this.exibicao = 'CRIAR';
    this.pagina.set('FORM');
  }

  onEdicaoSolicitada(idTag: string): void {
    const tag = this.tags().find((atual) => atual.id === idTag);
    if (!tag) {
      return;
    }

    this.exibicao = 'EDITAR';
    this.tagEmEdicao = { ...tag };
    this.pagina.set('FORM');
  }

  onVoltarSolicitado(): void {
    this.pagina.set('LIST');
  }

  onOperacaoRealizada(operacao: Operacao): void {
    if (operacao.tipoOperacao === 'CRIAR') {
      this.criarTag(operacao.infoTag);
    } else {
      this.editarTag(operacao.infoTag);
    }
    this.pagina.set('LIST');
  }

  onExclusaoSolicitada(idTag: string): void {
    if (!window.confirm('Deseja excluir essa Tag?')) {
      return;
    }

    this.erro.set(null);
    this.tagsService.excluirTag(idTag).subscribe({
      next: () => this.tags.update((tags) => tags.filter((tag) => tag.id !== idTag)),
      error: (erro: unknown) => this.registrarErro('Não foi possível excluir a tag.', erro),
    });
  }

  onSelecaoSolicitada(idTag: string): void {
    const tag = this.tags().find((atual) => atual.id === idTag);

    if (!tag) {
      return;
    }

    const selecionada = { ...tag };
    this.tagSelecionada.set(selecionada);
    this.mensagemGateway.set(null);

    try {
      localStorage.setItem(SELECTED_TAG_STORAGE_KEY, JSON.stringify(selecionada));
    } catch {
      /* storage indisponível: a comunicação por evento continua */
    }

    // Comunicação com o apicenter-gateway: a shell apenas hospeda os dois elementos
    window.dispatchEvent(new CustomEvent(TAG_SELECTED_EVENT, { detail: selecionada }));
  }

  private restaurarTagSelecionada(): void {
    try {
      const salva = localStorage.getItem(SELECTED_TAG_STORAGE_KEY);
      this.tagSelecionada.set(salva ? (JSON.parse(salva) as Tag) : null);
    } catch {
      this.tagSelecionada.set(null);
    }
  }

  private proximoIdNumerico(): string {
    const maior = this.tags().reduce((maximo, tag) => {
      const numero = Number(tag.id);
      return Number.isFinite(numero) && numero > maximo ? numero : maximo;
    }, 0);

    return String(maior + 1).padStart(3, '0');
  }

  private carregarTags(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.tagsService.listarTags().subscribe({
      next: (tags) =>
        this.tags.set(
          [...tags].sort((a, b) => Number(a.id) - Number(b.id)),
        ),
      error: (erro: unknown) => this.registrarErro('Não foi possível carregar as tags.', erro),
      complete: () => this.carregando.set(false),
    });
  }

  private registrarErro(mensagem: string, erro: unknown): void {
    const detalhe = erro instanceof Error ? erro.message : 'Erro desconhecido.';
    this.erro.set(`${mensagem} ${detalhe}`);
  }
}

function normalizarNome(valor: string): string {
  return valor.trim().toLowerCase();
}
