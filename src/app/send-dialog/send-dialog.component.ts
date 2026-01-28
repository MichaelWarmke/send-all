import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { from, of, throwError } from 'rxjs';
import { concatMap, catchError, tap, finalize } from 'rxjs/operators';
import { Item, MOCK_ITEMS } from '../models/item.model';
import { SendService } from '../services/send.service';

@Component({
  selector: 'app-send-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './send-dialog.component.html',
  styleUrls: ['./send-dialog.component.css']
})
export class SendDialogComponent implements OnInit {
  items: Item[] = JSON.parse(JSON.stringify(MOCK_ITEMS));
  form: FormGroup;
  selectAllControl: FormControl = new FormControl(false);
  isProcessing = false;
  
  private destroyRef = inject(DestroyRef);

  constructor(private fb: FormBuilder, private sendService: SendService) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    this.initForm(this.items);
    
    // Select All logic
    this.selectAllControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(checked => {
        if (checked !== null) {
          this.toggleSelectAll(checked);
        }
      });
  }

  getControl(id: string): FormControl {
    return this.form.get(id) as FormControl;
  }

  initForm(items: Item[]) {
    items.forEach(item => {
      this.createControl(item);
      
      if (item.children) {
        item.children.forEach(child => {
           this.createControl(child, item);
        });
      }
    });
  }

  private createControl(item: Item, parent?: Item) {
    // Item is disabled if it's explicitly disabled OR if its parent is disabled
    const isDisabled = !!item.disabled || (parent ? !!parent.disabled : false);
    const control = this.fb.control({ value: false, disabled: isDisabled });
    this.form.addControl(item.id, control);

    if (parent) {
      // Auto-select parent when child is selected
      control.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(checked => {
          if (checked) {
            this.form.get(parent.id)?.setValue(true);
          }
        });
    }
  }

  toggleSelectAll(checked: boolean) {
    this.items.forEach(item => {
      this.setControlValue(item.id, checked);
      if (item.children) {
        item.children.forEach(child => {
          this.setControlValue(child.id, checked);
        });
      }
    });
  }

  private setControlValue(id: string, checked: boolean) {
    const control = this.form.get(id);
    if (control && !control.disabled) {
      control.setValue(checked);
    }
  }

  getFlattenedItems(): Item[] {
    const flattened: Item[] = [];
    this.items.forEach(item => {
      flattened.push(item);
      if (item.children) {
        flattened.push(...item.children);
      }
    });
    return flattened;
  }

  onSend() {
    if (this.isProcessing) return;
    
    const allItems = this.getFlattenedItems();
    // Only process items that are selected AND not already successful (optional refinement)
    const selectedItems = allItems.filter(item => this.form.get(item.id)?.value === true && item.status !== 'success');
    
    if (selectedItems.length === 0) return;

    this.isProcessing = true;
    this.form.disable();

    from(selectedItems).pipe(
      concatMap(item => {
        item.status = 'sending';
        return this.sendService.send(item).pipe(
          tap(() => {
            item.status = 'success';
          }),
          catchError(err => {
            item.status = 'error';
            item.errorMessage = err.message || 'Unknown error occurred';
            // Stop the sequence by propagating the error
            return throwError(() => err);
          })
        );
      }),
      finalize(() => {
        this.isProcessing = false;
        this.form.enable();
      })
    ).subscribe({
      next: () => {},
      error: (err) => {
        console.error('Process stopped due to error', err);
      },
      complete: () => {
        console.log('All items processed');
      }
    });
  }

  onCancel() {
    console.log('Dialog cancelled');
    // In a real app, this would emit an event or close a modal
  }
}
