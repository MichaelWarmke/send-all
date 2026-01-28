import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Item } from '../models/item.model';

export interface SendResponse {
  success: boolean;
  id: string;
}

@Injectable({
  providedIn: 'root'
})
export class SendService {

  constructor() { }

  send(item: Item): Observable<SendResponse> {
    // Simulate network delay
    const delayMs = 1500;
    
    // Simulate failure for specific item
    if (item.name.includes('Will Fail')) {
      return throwError(() => new Error(`Failed to send ${item.name}`)).pipe(delay(delayMs));
    }

    return of({ success: true, id: item.id }).pipe(delay(delayMs));
  }
}
