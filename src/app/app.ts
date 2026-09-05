import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CallsService, Call } from './services/calls';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Phonex');

  calls = signal<Call[]>([]);
  selectedFile: File | null = null;
  batchId = 1;
  message = signal('');
  campaignRunning = signal(false);
  delaySeconds = signal(5);
  delayInput = 5;

  constructor(private callsService: CallsService) {
    this.loadCalls();
    this.loadCampaignStatus();
  }

  loadCalls() {
    this.callsService.getAll().subscribe({
      next: (data) => this.calls.set(data),
      error: (err) => console.error('Error al cargar llamadas:', err)
    });
  }

  loadCampaignStatus() {
    this.callsService.getCampaignStatus().subscribe({
      next: (res) => {
        this.campaignRunning.set(res.running);
        this.delaySeconds.set(res.delaySeconds);
        this.delayInput = res.delaySeconds;
      },
      error: (err) => console.error('Error al obtener estado:', err)
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  uploadExcel() {
    if (!this.selectedFile) {
      this.message.set('Selecciona un archivo primero');
      return;
    }

    this.callsService.importExcel(this.selectedFile, this.batchId).subscribe({
      next: (res) => {
        this.message.set(`Excel importado: ${res.total} números agregados`);
        this.loadCalls();
      },
      error: (err) => {
        this.message.set('Error al importar el Excel');
        console.error(err);
      }
    });
  }

  startCampaign() {
    this.callsService.startCampaign().subscribe({
      next: (res) => {
        this.campaignRunning.set(res.running);
        this.message.set('Marcador iniciado');
      },
      error: (err) => console.error(err)
    });
  }

  stopCampaign() {
    this.callsService.stopCampaign().subscribe({
      next: (res) => {
        this.campaignRunning.set(res.running);
        this.message.set('Marcador detenido');
      },
      error: (err) => console.error(err)
    });
  }

  updateDelay() {
    this.callsService.setDelay(this.delayInput).subscribe({
      next: (res) => {
        this.delaySeconds.set(res.delaySeconds);
        this.message.set(`Tiempo entre llamadas actualizado a ${res.delaySeconds}s`);
      },
      error: (err) => console.error(err)
    });
  }

  refresh() {
    this.loadCalls();
    this.loadCampaignStatus();
  }

  downloadExcel() {
    this.callsService.downloadExcel().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resultados.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.message.set('Error al descargar el Excel');
        console.error(err);
      }
    });
  }

  deleteAllCalls() {
    const confirmed = window.confirm('¿Seguro que quieres borrar todos los registros? Esta acción no se puede deshacer.');
    if (!confirmed) return;

    this.callsService.deleteAll().subscribe({
      next: () => {
        this.message.set('Todos los registros fueron eliminados');
        this.loadCalls();
      },
      error: (err) => {
        this.message.set('Error al borrar los registros');
        console.error(err);
      }
    });
  }

  countByStatus(status: string): number {
    return this.calls().filter(c => c.status === status).length;
  }
    displayLabel(status: string): string {
    if (status === 'CONTESTO' || status === 'OCUPADO') return 'SI';
    if (status === 'NO_DISPONIBLE') return 'NO';
    return status;
  }
}