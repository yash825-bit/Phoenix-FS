import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { FileService, BackendFileMetadata } from './file.service';

export interface ExplorerFile {
  id: string;
  name: string;
  type: string;
  contentType: string;
}

@Component({
  selector: 'app-file-explorer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './file-explorer.html',
  styleUrls: ['./file-explorer.css'],
})
export class FileExplorer implements OnInit {
  // Use Signals so UI updates immediately on async HTTP responses
  files = signal<ExplorerFile[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('All Files');
  isDragging = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');

  filteredFiles = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const category = this.selectedCategory();

    return this.files().filter((file) => {
      const matchesSearch = file.name.toLowerCase().includes(term);
      const matchesCategory = category === 'All Files' || file.type === category;
      return matchesSearch && matchesCategory;
    });
  });

  constructor(private fileService: FileService) {}

  ngOnInit(): void {
    this.loadFiles();
  }

  loadFiles(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.fileService.getAllFiles().subscribe({
      next: (data: BackendFileMetadata[]) => {
        const mapped = data.map((item) => ({
          id: item.name,
          name: item.name,
          type: this.formatFileType(item.name, item.contentType),
          contentType: item.contentType,
        }));
        this.files.set(mapped);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading files from backend:', err);
        this.errorMessage.set('Failed to connect to storage server.');
        this.isLoading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  onCategoryChange(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
  }

  openFilePicker(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadMultipleFiles(Array.from(input.files));
      input.value = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.uploadMultipleFiles(Array.from(event.dataTransfer.files));
    }
  }

  private uploadMultipleFiles(selectedFiles: File[]): void {
    this.errorMessage.set('');
    const uploadRequests = selectedFiles.map((file) => this.fileService.uploadFile(file));

    forkJoin(uploadRequests).subscribe({
      next: () => {
        this.loadFiles(); // Re-fetches from PostgreSQL and updates the signal
      },
      error: (err) => {
        console.error('File upload failed:', err);
        this.errorMessage.set('One or more files failed to upload.');
      },
    });
  }

  downloadFile(file: ExplorerFile): void {
    this.fileService.downloadFile(file.name).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        this.errorMessage.set(`Failed to download ${file.name}.`);
      },
    });
  }

  deleteFile(id: string): void {
    this.fileService.deleteFile(id).subscribe({
      next: () => {
        this.loadFiles();
      },
      error: (err) => {
        console.error('Delete failed:', err);
        this.errorMessage.set(`Failed to delete ${id}.`);
      },
    });
  }

  private formatFileType(fileName: string, contentType: string): string {
    const parts = fileName.split('.');
    if (parts.length > 1) {
      return parts.pop()!.toUpperCase();
    }
    return contentType ? contentType.toUpperCase() : 'FILE';
  }
}

// interface StoredFile {
//   id: number;
//   name: string;
//   type: string;
//   size: string;
//   uploaded: string;
//   replicas: number;
//   status: string;
//   originalFile?: File;
// }

// @Component({
//   selector: 'app-file-explorer',
//   standalone: true,
//   imports: [],
//   templateUrl: './file-explorer.html',
//   styleUrl: './file-explorer.css',
// })
// export class FileExplorer {
//   searchTerm = '';
//   selectedCategory = 'All Files';
//   isDragging = false;

//   files: StoredFile[] = [
//     {
//       id: 1,
//       name: 'architecture.pdf',
//       type: 'PDF',
//       size: '2.4 MB',
//       uploaded: 'Dec 02, 2026',
//       replicas: 3,
//       status: 'Healthy',
//     },
//     {
//       id: 2,
//       name: 'project-documentation.docx',
//       type: 'DOCX',
//       size: '1.8 MB',
//       uploaded: 'Dec 01, 2026',
//       replicas: 3,
//       status: 'Healthy',
//     },
//     {
//       id: 3,
//       name: 'system-backup.zip',
//       type: 'ZIP',
//       size: '850 MB',
//       uploaded: 'Nov 29, 2026',
//       replicas: 3,
//       status: 'Healthy',
//     },
//     {
//       id: 4,
//       name: 'database-schema.sql',
//       type: 'SQL',
//       size: '420 KB',
//       uploaded: 'Nov 28, 2026',
//       replicas: 2,
//       status: 'Degraded',
//     },
//     {
//       id: 5,
//       name: 'network-topology.png',
//       type: 'PNG',
//       size: '3.2 MB',
//       uploaded: 'Nov 25, 2026',
//       replicas: 3,
//       status: 'Healthy',
//     },
//     {
//       id: 6,
//       name: 'configuration.json',
//       type: 'JSON',
//       size: '12 KB',
//       uploaded: 'Nov 23, 2026',
//       replicas: 3,
//       status: 'Healthy',
//     },
//   ];

//   get pendingFiles(): number {
//     return this.files.filter((f) => f.status === 'Pending').length;
//   }
//   get filteredFiles(): StoredFile[] {
//     return this.files.filter((file) => {
//       const matchesSearch = file.name.toLowerCase().includes(this.searchTerm.toLowerCase());

//       const matchesCategory =
//         this.selectedCategory === 'All Files' || file.type === this.selectedCategory;

//       return matchesSearch && matchesCategory;
//     });
//   }

//   get totalSize(): number {
//     return this.files.length;
//   }

//   get healthyFiles(): number {
//     return this.files.filter((f) => f.status === 'Healthy').length;
//   }

//   get totalReplicas(): number {
//     return this.files.reduce((sum, file) => sum + file.replicas, 0);
//   }

//   onSearch(event: Event): void {
//     this.searchTerm = (event.target as HTMLInputElement).value;
//   }

//   onCategoryChange(event: Event): void {
//     this.selectedCategory = (event.target as HTMLSelectElement).value;
//   }

//   openFilePicker(input: HTMLInputElement): void {
//     input.click();
//   }

//   onFileSelected(event: Event): void {
//     const input = event.target as HTMLInputElement;
//     const selectedFiles = input.files;

//     if (!selectedFiles) return;

//     Array.from(selectedFiles).forEach((file) => {
//       this.addFile(file);
//     });

//     input.value = '';
//   }

//   addFile(file: File): void {
//     const extension = file.name.split('.').pop()?.toUpperCase() || 'FILE';

//     const newFile: StoredFile = {
//       id: Date.now() + Math.random(),
//       name: file.name,
//       type: extension,
//       size: this.formatSize(file.size),
//       uploaded: new Date().toLocaleDateString('en-US', {
//         month: 'short',
//         day: '2-digit',
//         year: 'numeric',
//       }),
//       replicas: 0,
//       status: 'Pending',
//       originalFile: file,
//     };

//     this.files.unshift(newFile);
//   }

//   formatSize(bytes: number): string {
//     if (bytes < 1024) return bytes + ' B';
//     if (bytes < 1024 * 1024) {
//       return (bytes / 1024).toFixed(1) + ' KB';
//     }

//     return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
//   }

//   onDragOver(event: DragEvent): void {
//     event.preventDefault();
//     this.isDragging = true;
//   }

//   onDragLeave(event: DragEvent): void {
//     event.preventDefault();
//     this.isDragging = false;
//   }

//   onDrop(event: DragEvent): void {
//     event.preventDefault();
//     this.isDragging = false;

//     if (event.dataTransfer?.files) {
//       Array.from(event.dataTransfer.files).forEach((file) => {
//         this.addFile(file);
//       });
//     }
//   }

//   downloadFile(file: StoredFile): void {
//     let blob: Blob;

//     if (file.originalFile) {
//       blob = file.originalFile;
//     } else {
//       blob = new Blob([`Phenix-FS demo file: ${file.name}`], { type: 'text/plain' });
//     }

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');

//     link.href = url;
//     link.download = file.name;
//     link.click();

//     URL.revokeObjectURL(url);
//   }

//   deleteFile(id: number): void {
//     this.files = this.files.filter((file) => file.id !== id);
//   }
// }
