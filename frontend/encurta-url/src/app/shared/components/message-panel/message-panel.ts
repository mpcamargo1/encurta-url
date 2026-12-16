import { afterRenderEffect, Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { CopyField } from '../copy-field/copy-field';
import { MessagesService } from './messages-service';

@Component({
  selector: 'app-message-panel',
  imports: [CopyField],
  templateUrl: './message-panel.html',
  styleUrl: './message-panel.css',
})
export class MessagePanel {
  readonly messagesService = inject(MessagesService);

  readonly isCollapsed = signal(false);

  static readonly COLLAPSED_RATIO = 0.45;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly clip = viewChild<ElementRef<HTMLElement>>('clip');

  constructor() {
    effect(() => {
      this.messagesService.message();
      this.isCollapsed.set(false);
    });

    afterRenderEffect(() => {
      this.messagesService.message();
      this.restartDropDownAnimation();
    });

    afterRenderEffect(() => {
      this.updateClipHeight(this.isCollapsed());
    });
  }

  toggleCollapsed() {
    this.isCollapsed.update((collapsed) => !collapsed);
  }

  private restartDropDownAnimation() {
    const el = this.panel()?.nativeElement;
    if (!el) return;

    el.style.animation = 'none';
    void el.offsetHeight;
    el.style.animation = '';
  }

  private updateClipHeight(collapsed: boolean) {
    const el = this.clip()?.nativeElement;
    if (!el) return;

    if (collapsed) {
      this.collapseClip(el);
    } else if (el.style.height) {
      this.expandClip(el);
    }
  }

  private collapseClip(el: HTMLElement) {
    const fullHeight = el.scrollHeight;

    el.style.height = `${fullHeight}px`;
    void el.offsetHeight;
    el.style.height = `${Math.round(fullHeight * MessagePanel.COLLAPSED_RATIO)}px`;
  }

  private expandClip(el: HTMLElement) {
    if (getComputedStyle(el).transitionDuration === '0s') {
      el.style.height = '';
      return;
    }

    el.style.height = `${el.scrollHeight}px`;
    el.addEventListener('transitionend', () => {
      if (!this.isCollapsed()) el.style.height = '';
    }, { once: true });
  }
}
