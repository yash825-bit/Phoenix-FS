import { Component } from '@angular/core';

interface StoredFile {
  id: number;
  name: string;
  type: string;
  size: string;
  uploaded: string;
  replicas: number;
  status: string;
  originalFile?: File;
}

@Component({
  selector: 'app-file-explorer',
  standalone: true,
  imports: [],
  templateUrl: './file-explorer.html',
  styleUrl: './file-explorer.css',
})
export class FileExplorer {
  searchTerm = '';
  selectedCategory = 'All Files';
  isDragging = false;

  files: StoredFile[] = [
    {
      id: 1,
      name: 'architecture.pdf',
      type: 'PDF',
      size: '2.4 MB',
      uploaded: 'Dec 02, 2026',
      replicas: 3,
      status: 'Healthy',
    },
    {
      id: 2,
      name: 'project-documentation.docx',
      type: 'DOCX',
      size: '1.8 MB',
      uploaded: 'Dec 01, 2026',
      replicas: 3,
      status: 'Healthy',
    },
    {
      id: 3,
      name: 'system-backup.zip',
      type: 'ZIP',
      size: '850 MB',
      uploaded: 'Nov 29, 2026',
      replicas: 3,
      status: 'Healthy',
    },
    {
      id: 4,
      name: 'database-schema.sql',
      type: 'SQL',
      size: '420 KB',
      uploaded: 'Nov 28, 2026',
      replicas: 2,
      status: 'Degraded',
    },
    {
      id: 5,
      name: 'network-topology.png',
      type: 'PNG',
      size: '3.2 MB',
      uploaded: 'Nov 25, 2026',
      replicas: 3,
      status: 'Healthy',
    },
    {
      id: 6,
      name: 'configuration.json',
      type: 'JSON',
      size: '12 KB',
      uploaded: 'Nov 23, 2026',
      replicas: 3,
      status: 'Healthy',
    },
  ];

  get pendingFiles(): number {
    return this.files.filter((f) => f.status === 'Pending').length;
  }
  get filteredFiles(): StoredFile[] {
    return this.files.filter((file) => {
      const matchesSearch = file.name.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCategory =
        this.selectedCategory === 'All Files' || file.type === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  get totalSize(): number {
    return this.files.length;
  }

  get healthyFiles(): number {
    return this.files.filter((f) => f.status === 'Healthy').length;
  }

  get totalReplicas(): number {
    return this.files.reduce((sum, file) => sum + file.replicas, 0);
  }

  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
  }

  onCategoryChange(event: Event): void {
    this.selectedCategory = (event.target as HTMLSelectElement).value;
  }

  openFilePicker(input: HTMLInputElement): void {
    input.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectedFiles = input.files;

    if (!selectedFiles) return;

    Array.from(selectedFiles).forEach((file) => {
      this.addFile(file);
    });

    input.value = '';
  }

  addFile(file: File): void {
    const extension = file.name.split('.').pop()?.toUpperCase() || 'FILE';

    const newFile: StoredFile = {
      id: Date.now() + Math.random(),
      name: file.name,
      type: extension,
      size: this.formatSize(file.size),
      uploaded: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      replicas: 0,
      status: 'Pending',
      originalFile: file,
    };

    this.files.unshift(newFile);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    }

    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;

    if (event.dataTransfer?.files) {
      Array.from(event.dataTransfer.files).forEach((file) => {
        this.addFile(file);
      });
    }
  }

  downloadFile(file: StoredFile): void {
    let blob: Blob;

    if (file.originalFile) {
      blob = file.originalFile;
    } else {
      blob = new Blob([`Phenix-FS demo file: ${file.name}`], { type: 'text/plain' });
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = file.name;
    link.click();

    URL.revokeObjectURL(url);
  }

  deleteFile(id: number): void {
    this.files = this.files.filter((file) => file.id !== id);
  }
}
