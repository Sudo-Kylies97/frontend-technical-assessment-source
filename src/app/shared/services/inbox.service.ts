import { Injectable, signal, computed } from '@angular/core';
import { BrazeContentCard } from '@models/braze/braze-content-card';

@Injectable({
  providedIn: 'root'
})
export class InboxService {
  cards = signal<BrazeContentCard[]>([]);

  readonly unreadCount = computed(() =>
    this.cards().filter((card) => !card.dismissed && !card.viewed).length
  );

  readonly hasUnread = computed(() => this.unreadCount() > 0);

  constructor() {
    this.loadContentCards();
  }

  private getBrazeInstance(): any {
    const rawWindow = window as any;
    return (
      rawWindow.BrazePlugin ||
      rawWindow.AppboyPlugin ||
      rawWindow.plugins?.BrazePlugin ||
      rawWindow.plugins?.AppboyPlugin ||
      rawWindow.appboy ||
      rawWindow.braze
    );
  }

  loadContentCards(): void {
    const braze = this.getBrazeInstance();
    if (braze) {
      if (typeof braze.getContentCardsFromCache === 'function') {
        braze.getContentCardsFromCache(
          (rawCards: any[]) => {
            if (Array.isArray(rawCards)) {
              const inboxCards = (rawCards as any[])
                .filter((card) => card.extras?.type === 'inbox')
                .map((card) => ({
                  ...card,
                  dismissed: card.dismissed ?? false,
                  viewed: card.viewed ?? false,
                  openURLInWebView: card.openURLInWebView ?? false
                })) as BrazeContentCard[];
              this.cards.set(inboxCards);
              return;
            }
            this.cards.set([]);
          },
          (error: any) => {
            console.warn('InboxService.getContentCardsFromCache error', error);
            this.cards.set([]);
          }
        );
        return;
      }

      if (typeof braze.getCachedContentCards === 'function') {
        try {
          const rawCards = braze.getCachedContentCards();
          if (Array.isArray(rawCards)) {
            const inboxCards = (rawCards as any[])
              .filter((card) => card.extras?.type === 'inbox')
              .map((card) => ({
                ...card,
                dismissed: card.dismissed ?? false,
                viewed: card.viewed ?? false,
                openURLInWebView: card.openURLInWebView ?? false
              })) as BrazeContentCard[];
            this.cards.set(inboxCards);
            return;
          }
        } catch (error) {
          console.warn('InboxService.loadContentCards error', error);
        }
      }
    }

    this.cards.set([]);
  }

  refreshContentCards(): void {
    const braze = this.getBrazeInstance();
    if (braze && typeof braze.requestContentCardsRefresh === 'function') {
      braze.requestContentCardsRefresh();
    }
    // Reload cached cards when the SDK has refreshed them.
    setTimeout(() => this.loadContentCards(), 500);
  }

  markCardViewed(cardId: string): void {
    this.cards.update((current) =>
      current.map((card) =>
        card.id === cardId ? { ...card, viewed: true } : card
      )
    );
    try {
      const braze = this.getBrazeInstance();
      if (braze) {
        if (typeof braze.logContentCardImpression === 'function') {
          braze.logContentCardImpression(cardId);
        } else if (typeof braze.logContentCardImpressed === 'function') {
          braze.logContentCardImpressed(cardId);
        }
      }
    } catch (error) {
      console.warn('InboxService.markCardViewed log impression error', error);
    }
  }

  /**
   * Log that a user clicked/tapped a content card.
   */
  logCardClicked(cardId: string): void {
    try {
      const braze = this.getBrazeInstance();
      if (braze) {
        if (typeof braze.logContentCardClicked === 'function') {
          braze.logContentCardClicked(cardId);
        } else if (typeof braze.logContentCardClick === 'function') {
          braze.logContentCardClick(cardId);
        }
      }
    } catch (error) {
      console.warn('InboxService.logCardClicked error', error);
    }
  }

  markAllAsViewed(): void {
    this.cards.update((current) =>
      current.map((card) => ({ ...card, viewed: true }))
    );
  }

  dismissCard(cardId: string): void {
    this.cards.update((current) =>
      current.map((card) =>
        card.id === cardId ? { ...card, dismissed: true } : card
      )
    );
    try {
      const braze = this.getBrazeInstance();
      if (braze && typeof braze.logContentCardDismissed === 'function') {
        braze.logContentCardDismissed(cardId);
      } else if (braze && typeof braze.logContentCardDismissal === 'function') {
        braze.logContentCardDismissal(cardId);
      }
    } catch (error) {
      console.warn('InboxService.dismissCard error', error);
    }
  }
}
