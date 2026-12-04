import { Component, computed, input, output, signal } from '@angular/core';
import { Tag, TipoTag } from '../../Types';

type TipoFiltro = 'todas' | TipoTag;

const TAG_FILTER_KEY = 'apicenter:draft:tags-filter';
const TIPOS_FILTRO: TipoFiltro[] = ['todas', 'frontend', 'backend', 'database', 'infra', 'mensageria', 'observabilidade'];

function lerFiltroSalvo(): TipoFiltro {
  try {
    const salvo = localStorage.getItem(TAG_FILTER_KEY) as TipoFiltro | null;
    return salvo && TIPOS_FILTRO.includes(salvo) ? salvo : 'todas';
  } catch {
    return 'todas';
  }
}

@Component({
  selector: 'app-tags-list',
  imports: [],
  templateUrl: './tags-list.html',
  styleUrl: './tags-list.css',
})
export class TagsList {
  tags = input<Tag[]>([]);
  criacaoSolicitada = output();
  edicaoSolicitada = output<string>();
  exclusaoSolicitada = output<string>();
  selecaoSolicitada = output<string>();

  filtroTipo = signal<TipoFiltro>(lerFiltroSalvo());

  tagsFiltradas = computed(() => {
    const filtro = this.filtroTipo();
    const tags = this.tags();

    if (filtro === 'todas') {
      return tags;
    }

    return tags.filter((tag) => tag.type === filtro);
  });

  onFiltroAlterado(tipo: TipoFiltro): void {
    this.filtroTipo.set(tipo);
    try {
      localStorage.setItem(TAG_FILTER_KEY, tipo);
    } catch {
      void 0;
    }
  }

  onAdicionar(): void {
    this.criacaoSolicitada.emit();
  }

  onEditar(idTag: string): void {
    this.edicaoSolicitada.emit(idTag);
  }

  onExcluir(idTag: string): void {
    this.exclusaoSolicitada.emit(idTag);
  }

  onSelecionar(idTag: string): void {
    this.selecaoSolicitada.emit(idTag);
  }
}
