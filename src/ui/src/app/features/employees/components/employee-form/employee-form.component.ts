import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container">
      <div class="header">
        <h1>{{ isEditMode ? 'Edit' : 'Add' }} Employee</h1>
        <button type="button" class="btn btn-secondary" routerLink="/employees">Cancel</button>
      </div>

      <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()" class="form">
        <div *ngIf="error()" class="alert alert-error">
          {{ error() }}
        </div>

        <section class="card shadow-sm mb-4">
          <div class="card-header">
            <h3>Demographics</h3>
          </div>
          <div class="card-body">
            <div class="form-grid">
              <div class="form-group">
                <label>First Name</label>
                <input formControlName="firstName" [class.invalid]="isInvalid('firstName')">
                <div *ngIf="isInvalid('firstName')" class="error-text">First name is required.</div>
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input formControlName="lastName" [class.invalid]="isInvalid('lastName')">
                <div *ngIf="isInvalid('lastName')" class="error-text">Last name is required.</div>
              </div>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label>Date of Birth</label>
                <input type="date" formControlName="dob" [class.invalid]="isInvalid('dob')">
                <div *ngIf="isInvalid('dob')" class="error-text">
                  {{ employeeForm.get('dob')?.errors?.['futureDate'] ? 'DOB cannot be in the future.' : 'DOB is required.' }}
                </div>
              </div>
              <div class="form-group">
                <label>Gender</label>
                <select formControlName="gender">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div class="form-group mt-3">
              <label>Notes</label>
              <textarea formControlName="notes" placeholder="Optional notes..."></textarea>
            </div>
          </div>
        </section>

        <section class="card shadow-sm mb-4">
          <div class="card-header d-flex justify-content-between">
            <h3>Addresses</h3>
            <button type="button" class="btn btn-secondary btn-sm" (click)="addAddress()">+ Add Address</button>
          </div>
          <div class="card-body">
            <div formArrayName="addresses">
              <div *ngFor="let addr of addresses.controls; let i=index" [formGroupName]="i" class="address-item">
                <div class="address-header">
                  <span class="badge">Address #{{ i + 1 }}</span>
                  <button type="button" class="btn-text danger" (click)="removeAddress(i)" *ngIf="addresses.length > 1">Remove</button>
                </div>
                <div class="form-grid">
                  <div class="form-group">
                    <label>Type</label>
                    <input formControlName="type" placeholder="Home, Work, etc.">
                  </div>
                  <div class="form-group checkbox-group">
                    <label class="checkbox-label">
                      <input type="checkbox" formControlName="isPrimary"> Primary Address
                    </label>
                  </div>
                </div>
                <div class="form-group">
                  <label>Street Line 1</label>
                  <input formControlName="line1">
                </div>
                <div class="form-grid-3">
                  <div class="form-group">
                    <label>City</label>
                    <input formControlName="city">
                  </div>
                  <div class="form-group">
                    <label>State</label>
                    <input formControlName="state">
                  </div>
                  <div class="form-group">
                    <label>Postal Code</label>
                    <input formControlName="postalCode">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary lg" [disabled]="employeeForm.invalid || isLoading()">
            {{ isLoading() ? 'Saving...' : 'Save Employee Profile' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .container { max-width: 800px; margin: 0 auto; padding: 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .card { background: white; border-radius: 0.5rem; border: 1px solid #e5e7eb; overflow: hidden; margin-bottom: 1.5rem; }
    .card-header { padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb; background: #f8fafc; }
    .card-body { padding: 1.5rem; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1rem; }
    .form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.5rem; margin-bottom: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.375rem; }
    label { font-size: 0.875rem; font-weight: 600; color: #374151; }
    input, select, textarea { padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem; font-size: 0.875rem; }
    input:focus, select:focus, textarea:focus { outline: none; border-color: #4f46e5; ring: 2px solid #c7d2fe; }
    input.invalid { border-color: #ef4444; }
    .error-text { font-size: 0.75rem; color: #ef4444; }
    .address-item { padding: 1.5rem; border: 1px solid #f3f4f6; border-radius: 0.5rem; background: #fcfcfd; margin-bottom: 1.5rem; }
    .address-header { display: flex; justify-content: space-between; margin-bottom: 1rem; }
    .checkbox-group { justify-content: center; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 1rem; }
    .btn.lg { padding: 0.75rem 2rem; font-size: 1rem; }
    .btn-text { background: none; border: none; font-size: 0.875rem; font-weight: 500; cursor: pointer; }
    .btn-text.danger { color: #ef4444; }
    .mt-3 { margin-top: 0.75rem; }
    .d-flex { display: flex; }
    .justify-content-between { justify-content: space-between; }
    .badge { padding: 0.25rem 0.5rem; background: #e0e7ff; color: #4338ca; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
  `]
})
export class EmployeeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  employeeForm: FormGroup;
  isEditMode = false;
  employeeId: string | null = null;
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor() {
    this.employeeForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dob: ['', [Validators.required, this.noFutureDateValidator]],
      gender: ['Male', Validators.required],
      notes: [''],
      addresses: this.fb.array([])
    });
  }

  get addresses() {
    return this.employeeForm.get('addresses') as FormArray;
  }

  noFutureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const date = new Date(control.value);
    const today = new Date();
    return date > today ? { futureDate: true } : null;
  }

  isInvalid(field: string): boolean {
    const control = this.employeeForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id');
    if (this.employeeId) {
      this.isEditMode = true;
      this.isLoading.set(true);
      this.employeeService.getEmployeeById(this.employeeId).pipe(
        catchError(err => {
          this.error.set('Failed to load employee details.');
          this.isLoading.set(false);
          return of(null);
        })
      ).subscribe(emp => {
        if (emp) {
          const formattedDob = emp.dob ? new Date(emp.dob).toISOString().split('T')[0] : '';
          this.employeeForm.patchValue({
            firstName: emp.firstName,
            lastName: emp.lastName,
            dob: formattedDob,
            gender: emp.gender,
            notes: emp.notes
          });
          emp.addresses.forEach(addr => this.addAddress(addr));
        }
        this.isLoading.set(false);
      });
    } else {
      this.addAddress();
    }
  }

  addAddress(data?: any) {
    const addressGroup = this.fb.group({
      type: [data?.type || 'Home', Validators.required],
      isPrimary: [data?.isPrimary || false],
      line1: [data?.line1 || '', Validators.required],
      city: [data?.city || '', Validators.required],
      state: [data?.state || '', Validators.required],
      postalCode: [data?.postalCode || '', Validators.required],
      country: [data?.country || 'USA', Validators.required]
    });
    this.addresses.push(addressGroup);
  }

  removeAddress(index: number) {
    this.addresses.removeAt(index);
  }

  onSubmit() {
    if (this.employeeForm.invalid) return;

    this.isLoading.set(true);
    this.error.set(null);
    const employeeData = this.employeeForm.value;
    
    const obs$ = (this.isEditMode && this.employeeId) 
      ? this.employeeService.updateEmployee(this.employeeId, employeeData)
      : this.employeeService.createEmployee(employeeData);

    obs$.pipe(
      catchError(err => {
        this.error.set(err.error?.message || 'Failed to save employee profile. Please check if the data is correct.');
        this.isLoading.set(false);
        return of(null);
      })
    ).subscribe((res) => {
      if (res) {
        this.router.navigate(['/employees']);
      }
      this.isLoading.set(false);
    });
  }
}
