import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AdminApiService } from '../services/admin-api.service';

type BusinessTypeRow = Record<string, unknown> & {
  businessTypeId?: number;
  typeCode?: string;
  displayName?: string;
  active?: boolean;
};

@Component({
  selector: 'app-business-types',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './business-types.component.html',
  styleUrl: './business-types.component.scss',
})
export class BusinessTypesComponent implements OnInit {
  types: BusinessTypeRow[] = [];
  includeInactive = true;

  modalOpen = false;
  deleteModalOpen = false;
  saving = false;

  editing: BusinessTypeRow | null = null;
  form = { typeCode: '', displayName: '', active: true };
  deleteTarget: BusinessTypeRow | null = null;

  constructor(
    private readonly api: AdminApiService,
    private readonly toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getBusinessTypes(this.includeInactive).subscribe({
      next: (res: any) => {
        this.types = Array.isArray(res?.data) ? res.data : [];
      },
      error: (err) => this.toastr.error(err?.error?.message || 'Unable to load business types'),
    });
  }

  openCreate(): void {
    this.editing = null;
    this.form = { typeCode: '', displayName: '', active: true };
    this.modalOpen = true;
  }

  openEdit(type: BusinessTypeRow): void {
    this.editing = type;
    this.form = {
      typeCode: String(type['typeCode'] ?? ''),
      displayName: String(type['displayName'] ?? ''),
      active: Boolean(type['active']),
    };
    this.modalOpen = true;
  }

  closeModal(): void {
    if (this.saving) return;
    this.modalOpen = false;
    this.editing = null;
  }

  save(): void {
    if (!this.form.typeCode.trim()) {
      this.toastr.error('Type code is required');
      return;
    }
    if (!this.form.displayName.trim()) {
      this.toastr.error('Display name is required');
      return;
    }

    this.saving = true;
    const payload = {
      type_code: this.form.typeCode.trim(),
      display_name: this.form.displayName.trim(),
      active: this.form.active,
    };
    const request = this.editing?.businessTypeId
      ? this.api.updateBusinessType(this.editing.businessTypeId, payload)
      : this.api.createBusinessType(payload);

    request.subscribe({
      next: () => {
        this.toastr.success(this.editing ? 'Business type updated' : 'Business type created');
        this.saving = false;
        this.closeModal();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.message || 'Unable to save business type');
      },
    });
  }

  openDelete(type: BusinessTypeRow): void {
    this.deleteTarget = type;
    this.deleteModalOpen = true;
  }

  closeDelete(): void {
    if (this.saving) return;
    this.deleteModalOpen = false;
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.businessTypeId) return;
    this.saving = true;
    this.api.deleteBusinessType(this.deleteTarget.businessTypeId).subscribe({
      next: () => {
        this.toastr.success('Business type deleted');
        this.saving = false;
        this.closeDelete();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.message || 'Unable to delete business type');
      },
    });
  }
}
