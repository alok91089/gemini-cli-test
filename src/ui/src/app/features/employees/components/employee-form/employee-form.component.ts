import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.models';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="form-container">
      <h2>{{ isEditMode ? 'Edit' : 'Add' }} Employee</h2>
      
      <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()">
        <section class="basic-info">
          <h3>Demographics</h3>
          <div class="form-row">
            <div class="form-group">
              <label>First Name</label>
              <input formControlName="firstName">
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input formControlName="lastName">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>DOB</label>
              <input type="date" formControlName="dob">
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
          <div class="form-group">
            <label>Notes</label>
            <textarea formControlName="notes"></textarea>
          </div>
        </section>

        <section class="addresses">
          <div class="section-header">
            <h3>Addresses</h3>
            <button type="button" class="btn-sm" (click)="addAddress()">+ Add Address</button>
          </div>

          <div formArrayName="addresses">
            <div *ngFor="let addr of addresses.controls; let i=index" [formGroupName]="i" class="address-card">
              <div class="address-header">
                <h4>Address #{{ i + 1 }}</h4>
                <button type="button" class="btn-sm btn-danger" (click)="removeAddress(i)">Remove</button>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Type</label>
                  <input formControlName="type" placeholder="Home, Work, etc.">
                </div>
                <div class="form-group checkbox">
                  <label><input type="checkbox" formControlName="isPrimary"> Primary</label>
                </div>
              </div>
              <div class="form-group">
                <label>Line 1</label>
                <input formControlName="line1">
              </div>
              <div class="form-row">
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
        </section>

        <div class="form-actions">
          <button type="button" class="btn-secondary" routerLink="/employees">Cancel</button>
          <button type="submit" class="btn-primary" [disabled]="employeeForm.invalid">Save Employee</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container { padding: 1rem; max-width: 800px; margin: 0 auto; }
    section { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 2rem; }
    h3 { margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem; }
    .form-row { display: flex; gap: 1rem; margin-bottom: 1rem; }
    .form-group { flex: 1; display: flex; flexDirection: column; }
    .form-group.checkbox { flexDirection: row; align-items: center; gap: 0.5rem; padding-top: 1.5rem; }
    label { font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem; }
    input, select, textarea { padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
    textarea { height: 100px; }
    .address-card { border: 1px solid #eee; padding: 1rem; border-radius: 4px; margin-bottom: 1rem; position: relative; }
    .address-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .form-actions { display: flex; justify-content: flex-end; gap: 1rem; }
    .btn-primary { background: #007bff; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 4px; cursor: pointer; }
    .btn-secondary { background: #6c757d; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 4px; cursor: pointer; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.875rem; cursor: pointer; border-radius: 3px; border: 1px solid #ddd; }
    .btn-danger { background: #dc3545; color: white; border: none; }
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

  constructor() {
    this.employeeForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dob: ['', Validators.required],
      gender: ['Male', Validators.required],
      notes: [''],
      addresses: this.fb.array([])
    });
  }

  get addresses() {
    return this.employeeForm.get('addresses') as FormArray;
  }

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id');
    if (this.employeeId) {
      this.isEditMode = true;
      this.employeeService.getEmployeeById(this.employeeId).subscribe(emp => {
        // Format date for input[type="date"]
        const formattedDob = emp.dob ? new Date(emp.dob).toISOString().split('T')[0] : '';
        
        this.employeeForm.patchValue({
          firstName: emp.firstName,
          lastName: emp.lastName,
          dob: formattedDob,
          gender: emp.gender,
          notes: emp.notes
        });

        emp.addresses.forEach(addr => this.addAddress(addr));
      });
    } else {
      this.addAddress(); // Start with one empty address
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

    const employeeData = this.employeeForm.value;
    
    if (this.isEditMode && this.employeeId) {
      this.employeeService.updateEmployee(this.employeeId, employeeData).subscribe(() => {
        this.router.navigate(['/employees']);
      });
    } else {
      this.employeeService.createEmployee(employeeData).subscribe(() => {
        this.router.navigate(['/employees']);
      });
    }
  }
}
