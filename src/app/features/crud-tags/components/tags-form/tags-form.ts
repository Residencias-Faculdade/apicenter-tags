import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Exibicao, Operacao, Tag, TipoTag } from '../../Types';

const TAG_DRAFT_KEY = 'apicenter:draft:tags-form';

@Component({
  selector: 'app-tags-form',
  imports: [FormsModule],
  templateUrl: './tags-form.html',
  styleUrl: './tags-form.css',
})
export class TagsForm {
  voltarSolicitado = output();
  operacaoRealizada = output<Operacao>();
  exibicao = input<Exibicao>('CRIAR');
  tagParaEdicao = input<Tag>({
    id: '',
    name: '',
    description: '',
    type: 'frontend',
  });

  tagFormulario: Tag = {
    id: '',
    name: '',
    description: '',
    type: 'frontend',
  };

  ngOnInit(): void {
    if (this.exibicao() === 'EDITAR') {
      this.tagFormulario = { ...this.tagParaEdicao() };
      return;
    }
    this.restaurarRascunho();
  }

  salvarRascunho(): void {
    if (this.exibicao() !== 'CRIAR') {
      return;
    }
    try {
      localStorage.setItem(TAG_DRAFT_KEY, JSON.stringify(this.tagFormulario));
    } catch {
      void 0;
    }
  }

  private restaurarRascunho(): void {
    try {
      const raw = localStorage.getItem(TAG_DRAFT_KEY);
      if (!raw) {
        return;
      }
      const draft = JSON.parse(raw) as Partial<Tag>;
      if (typeof draft.name === 'string') {
        this.tagFormulario.name = draft.name;
      }
      if (typeof draft.description === 'string') {
        this.tagFormulario.description = draft.description;
      }
      const tipos: TipoTag[] = ['frontend', 'backend', 'database', 'infra', 'mensageria', 'observabilidade'];
      if (draft.type && tipos.includes(draft.type)) {
        this.tagFormulario.type = draft.type;
      }
    } catch {
      void 0;
    }
  }

  private limparRascunho(): void {
    try {
      localStorage.removeItem(TAG_DRAFT_KEY);
    } catch {
      void 0;
    }
  }

  onSubmeter(tipoOperacao: Exibicao): void {
    if (tipoOperacao === 'CRIAR') {
      this.limparRascunho();
    }
    this.operacaoRealizada.emit({
      tipoOperacao,
      infoTag: { ...this.tagFormulario },
    });
  }

  onVoltar(): void {
    this.voltarSolicitado.emit();
  }
}
