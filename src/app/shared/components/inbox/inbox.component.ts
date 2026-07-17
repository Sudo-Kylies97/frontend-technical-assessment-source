import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonAlert,
  ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { Router } from '@angular/router';

import { BrazeContentCard } from '@models/braze/braze-content-card';
import { MmCardComponent } from '@components/mm-card/mm-card.component';
import { DateTimeStringPipe } from '@pipes/date-time-string.pipe';
import { InboxService } from '@services/inbox.service';

addIcons({
  arrowBack
});

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonAlert,
    MmCardComponent,
    DateTimeStringPipe
  ],
  template: `
    <ion-header mode="ios" class="ion-no-border">
      <ion-toolbar color="light">
        <ion-button slot="start" fill="clear" (click)="closeInbox()">
          <ion-icon
            slot="icon-only"
            name="arrow-back"
            color="dark">
          </ion-icon>
        </ion-button>

        <ion-title>Notifications</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="inbox-content">

      @if(filteredCards().length === 0) {

        <div class="empty-state ion-padding">
          <p>No notifications</p>
        </div>

      } @else {

        <div class="cards-list ion-padding">

          @for(card of filteredCards(); track card.id) {

            <app-mm-card
              class="inbox-card"
              [title]="card.title"
              [showIcon]="true"
              [showDeleteIcon]="true"
              (click)="onCardClick($event, card)"
              (delete)="confirmDelete(card)"
            >

              <div class="card-content">
                <p class="description">
                  {{ card.cardDescription }}
                </p>

                <p class="timestamp">
                  {{ card.created | dateTimeString }}
                </p>
              </div>

            </app-mm-card>

          }

        </div>

      }

    </ion-content>

    <ion-alert
      [isOpen]="showDeleteAlert()"
      header="Delete Notification"
      [message]="deleteAlertMessage()"
      [buttons]="deleteAlertButtons">
    </ion-alert>
  `,
  styles: [`
    .inbox-content {
      --background: #f5f5f5;
    }

    .empty-state {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
      color: #999;
    }

    .cards-list {
      display: flex;
      flex-direction: column;
      gap: .5rem;
    }

    .card-content {
      padding: 0 1rem 1rem;
    }

    .description {
      margin: 0 0 .5rem;
      color: #555;
      font-size: .875rem;
      line-height: 1.4;
    }

    .timestamp {
      margin: 0;
      color: #999;
      font-size: .75rem;
    }
  `]
})
export class InboxComponent implements OnInit {

  private readonly modalController = inject(ModalController);
  private readonly inboxService = inject(InboxService);
  private readonly router = inject(Router);

  readonly showDeleteAlert = signal(false);
  readonly cardToDelete = signal<BrazeContentCard | null>(null);

  readonly filteredCards = computed(() =>
    this.inboxService.cards().filter(card => !card.dismissed)
  );

  readonly deleteAlertMessage = computed(() => {
    const card = this.cardToDelete();

    return card
      ? `Are you sure you want to delete "${card.title ?? 'this notification'}"?`
      : '';
  });

  readonly deleteAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
      handler: () => this.clearDeleteState()
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => this.deleteSelectedCard()
    }
  ];

  ngOnInit(): void {
    this.inboxService.loadContentCards();
    this.inboxService.markAllAsViewed();
  }

  onCardClick(event: Event, card: BrazeContentCard): void {
    event.stopPropagation();

    try {
      this.inboxService.markCardViewed(card.id);
      this.inboxService.logCardClicked(card.id);

      if (!card.url) {
        return;
      }

      if (card.openURLInWebView) {
        window.open(card.url, '_blank');
        return;
      }

      if (card.url.startsWith('/') || card.url.startsWith('#')) {
        this.router.navigateByUrl(card.url);
        return;
      }

      window.location.href = card.url;

    } catch (error) {
      console.warn('Error handling card click', error);
    }
  }

  confirmDelete(card: BrazeContentCard): void {
    this.cardToDelete.set(card);
    this.showDeleteAlert.set(true);
  }

  private deleteSelectedCard(): void {

    const card = this.cardToDelete();

    if (!card) {
      return;
    }

    try {
      this.inboxService.dismissCard(card.id);
      this.inboxService.refreshContentCards();
    } catch (error) {
      console.warn('Error deleting card', error);
    } finally {
      this.clearDeleteState();
    }
  }

  private clearDeleteState(): void {
    this.showDeleteAlert.set(false);
    this.cardToDelete.set(null);
  }

  closeInbox(): void {
    this.modalController.dismiss();
  }

}