import { Component, input, Output, EventEmitter } from '@angular/core';
import { ImageLoaderComponent } from '@components/image-loader/image-loader.component';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonImg, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';

addIcons({ close });

@Component({
  selector: 'app-mm-card',
  template: ` <ion-card class="ion-no-padding">
    <ion-card-header>
      <div class="mm-header-row">
        <div class="mm-header-left">
          @if(showIcon()) {
          <div class="m-r-1">
            <app-image-loader
              src="assets/icon/mm-cc-logo.png"
              imageClass="iconize"
              maxWidth="30px"
              skeletonDiameter="30px"
              skeletonBorderRadius="30px"
            ></app-image-loader>
          </div>
          }
        </div>

        <div class="mm-header-center">
          @if (title(); as title) {
          <ion-card-title class="mm-title">
            {{ title }}
          </ion-card-title>
          }
        </div>

        <div class="mm-header-right">
          @if(showDeleteIcon()) {
          <ion-button fill="clear" shape="round" class="mm-card-delete" (click)="$event.stopPropagation(); delete.emit()" aria-label="Delete notification">
            <ion-icon slot="icon-only" name="close"></ion-icon>
          </ion-button>
          }
          <ng-content select="[header-actions]"></ng-content>
        </div>
      </div>
    </ion-card-header>

    <ion-card-content>
      <ng-content></ng-content>
    </ion-card-content>
  </ion-card>`,
  styles: [`
    .mm-header-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
    }
    .mm-header-left {
      flex: 0 0 15%;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .mm-header-center {
      flex: 0 0 70%;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 0.5rem;
    }
    .mm-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #222;
    }
    .mm-header-right {
      flex: 0 0 15%;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    .mm-card-delete {
  --background: var(--ion-color-light);
  --color: var(--ion-color-danger);

  --border-color: var(--ion-color-danger);
  --border-style: solid;
  --border-width: 1.5px;

  --border-radius: 50%;

  width: 22px;
  height: 22px;

  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
}

.mm-card-delete ion-icon {
  color: var(--ion-color-danger);
}
  `],
  standalone: true,
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonImg, IonButton, IonIcon, ImageLoaderComponent]
})
export class MmCardComponent {
  title = input<string | undefined>('Mama Money');
  showIcon = input(true);
  showDeleteIcon = input(false);
  @Output() delete = new EventEmitter<void>();
}
