import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BackendFileMetadata {
  name: string;
  contentType: string;
}

@Injectable({
  providedIn: 'root',
})
export class FileService {
  private readonly baseUrl = 'http://localhost:8080/api/file';

  constructor(private http: HttpClient) {}

  // 1. Fetch all stored files metadata
  getAllFiles(): Observable<BackendFileMetadata[]> {
    return this.http.get<BackendFileMetadata[]>(this.baseUrl);
  }

  // 2. Upload a single file (Multipart FormData)
  uploadFile(file: File): Observable<{ name: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ name: string; message: string }>(`${this.baseUrl}/upload`, formData);
  }

  // 3. Download file binary as a Blob
  downloadFile(name: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/download/${encodeURIComponent(name)}`, {
      responseType: 'blob',
    });
  }

  // 4. Delete file by name
  deleteFile(name: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${encodeURIComponent(name)}`);
  }
}
