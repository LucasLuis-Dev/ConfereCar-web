import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ClickOutsideDirective } from '../../../directives/click-outside.directive';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly badge?: string;
}

@Component({
  selector: 'cc-select',
  standalone: true,
  imports: [ClickOutsideDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-select.component.html',
  styleUrl: './custom-select.component.scss',
})
export class CustomSelectComponent {
  readonly options = input.required<readonly SelectOption[]>();
  readonly value = input<string>('');
  readonly placeholder = input<string>('Selecionar');
  readonly ariaLabel = input<string>('Selecionar opção');
  readonly variant = input<'light' | 'ghost' | 'glass'>('light');
  readonly align = input<'left' | 'right'>('left');
  readonly valueChange = output<string>();

  protected readonly isOpen = signal(false);
  protected readonly highlightedIndex = signal(-1);

  protected readonly selectedOption = computed(
    () => this.options().find((opt) => opt.value === this.value()) ?? null,
  );

  protected readonly displayLabel = computed(
    () => this.selectedOption()?.label ?? this.placeholder(),
  );

  protected readonly hasSelection = computed(() => Boolean(this.value()));

  protected toggle(): void {
    const next = !this.isOpen();
    this.isOpen.set(next);
    if (next) {
      const idx = this.options().findIndex((opt) => opt.value === this.value());
      this.highlightedIndex.set(idx >= 0 ? idx : 0);
    }
  }

  protected close(): void {
    this.isOpen.set(false);
    this.highlightedIndex.set(-1);
  }

  protected selectOption(option: SelectOption): void {
    this.valueChange.emit(option.value);
    this.close();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const list = this.options();
    if (list.length === 0) {
      return;
    }

    switch (event.key) {
      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          this.close();
        }
        break;
      case 'Tab':
        this.close();
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (!this.isOpen()) {
          this.toggle();
        } else {
          this.highlightedIndex.update((i) => (i + 1) % list.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.isOpen()) {
          this.toggle();
        } else {
          this.highlightedIndex.update((i) => (i - 1 + list.length) % list.length);
        }
        break;
      case 'Enter':
      case ' ':
        if (this.isOpen()) {
          event.preventDefault();
          const idx = this.highlightedIndex();
          if (idx >= 0 && idx < list.length) {
            this.selectOption(list[idx]);
          }
        }
        break;
    }
  }
}
