import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';

interface Replica {
  nodeId: number;
  available: boolean;
}

interface FileChunk {
  id: string;
  replicas: Replica[];
}

interface ReplicatedFile {
  id: number;
  name: string;
  size: string;
  chunks: FileChunk[];
}

@Component({
  selector: 'app-replication',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './replication.html',
  styleUrl: './replication.css',
})
export class Replication {
  replicationFactor = 3;

  nodes = [
    { id: 1, name: 'Node 01', ip: '192.168.1.101' },
    { id: 2, name: 'Node 02', ip: '192.168.1.102' },
    { id: 3, name: 'Node 03', ip: '192.168.1.103' },
    { id: 4, name: 'Node 04', ip: '192.168.1.104' },
    { id: 5, name: 'Node 05', ip: '192.168.1.105' },
  ];

  files: ReplicatedFile[] = [
    {
      id: 1,
      name: 'research-paper.pdf',
      size: '12.4 MB',
      chunks: [
        {
          id: 'CH-001',
          replicas: [
            { nodeId: 1, available: true },
            { nodeId: 2, available: true },
            { nodeId: 3, available: true },
          ],
        },
        {
          id: 'CH-002',
          replicas: [
            { nodeId: 2, available: true },
            { nodeId: 3, available: true },
            { nodeId: 4, available: true },
          ],
        },
        {
          id: 'CH-003',
          replicas: [
            { nodeId: 1, available: true },
            { nodeId: 4, available: true },
            { nodeId: 5, available: true },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'project-backup.zip',
      size: '850 MB',
      chunks: [
        {
          id: 'CH-004',
          replicas: [
            { nodeId: 1, available: true },
            { nodeId: 2, available: true },
            { nodeId: 5, available: true },
          ],
        },
        {
          id: 'CH-005',
          replicas: [
            { nodeId: 2, available: true },
            { nodeId: 3, available: true },
            { nodeId: 4, available: true },
          ],
        },
      ],
    },
    {
      id: 3,
      name: 'database-schema.sql',
      size: '420 KB',
      chunks: [
        {
          id: 'CH-006',
          replicas: [
            { nodeId: 1, available: true },
            { nodeId: 3, available: false },
            { nodeId: 5, available: true },
          ],
        },
        {
          id: 'CH-007',
          replicas: [
            { nodeId: 2, available: true },
            { nodeId: 4, available: true },
          ],
        },
      ],
    },
    {
      id: 4,
      name: 'network-topology.png',
      size: '3.2 MB',
      chunks: [
        {
          id: 'CH-008',
          replicas: [
            { nodeId: 1, available: true },
            { nodeId: 2, available: true },
            { nodeId: 3, available: true },
          ],
        },
      ],
    },
  ];

  selectedFileId = 1;

  getHealthyChunks(file: ReplicatedFile): number {
    return file.chunks.filter((chunk) => this.isHealthy(chunk)).length;
  }

  get allChunks(): FileChunk[] {
    return this.files.flatMap((file) => file.chunks);
  }

  get totalFiles(): number {
    return this.files.length;
  }

  get totalChunks(): number {
    return this.allChunks.length;
  }

  get totalReplicas(): number {
    return this.allChunks.reduce((sum, chunk) => sum + chunk.replicas.length, 0);
  }

  get healthyChunks(): number {
    return this.allChunks.filter((chunk) => this.isHealthy(chunk)).length;
  }

  get underReplicatedChunks(): number {
    return this.allChunks.filter((chunk) => this.isUnderReplicated(chunk)).length;
  }

  get selectedFile(): ReplicatedFile | undefined {
    return this.files.find((file) => file.id === this.selectedFileId);
  }

  get availableReplicas(): number {
    return this.allChunks.reduce(
      (sum, chunk) => sum + chunk.replicas.filter((r) => r.available).length,
      0,
    );
  }

  get replicationHealth(): number {
    if (!this.totalChunks) return 100;

    return Math.round((this.healthyChunks / this.totalChunks) * 100);
  }

  isHealthy(chunk: FileChunk): boolean {
    return chunk.replicas.filter((r) => r.available).length >= this.replicationFactor;
  }

  isUnderReplicated(chunk: FileChunk): boolean {
    return chunk.replicas.filter((r) => r.available).length < this.replicationFactor;
  }

  getAvailableCount(chunk: FileChunk): number {
    return chunk.replicas.filter((r) => r.available).length;
  }

  getNodeName(nodeId: number): string {
    return this.nodes.find((n) => n.id === nodeId)?.name ?? 'Unknown Node';
  }

  getNodeDistribution(nodeId: number): number {
    return this.allChunks.filter((chunk) =>
      chunk.replicas.some((replica) => replica.nodeId === nodeId),
    ).length;
  }

  selectFile(fileId: number): void {
    this.selectedFileId = fileId;
  }

  toggleReplica(chunk: FileChunk, replica: Replica): void {
    replica.available = !replica.available;
  }

  restoreReplica(chunk: FileChunk): void {
    if (this.isHealthy(chunk)) return;

    const existingNodeIds = chunk.replicas.map((replica) => replica.nodeId);

    const availableNode = this.nodes.find((node) => !existingNodeIds.includes(node.id));

    if (!availableNode) return;

    chunk.replicas.push({
      nodeId: availableNode.id,
      available: true,
    });
  }

  setReplicationFactor(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);

    if (Number.isInteger(value) && value >= 1 && value <= 5) {
      this.replicationFactor = value;
    }
  }

  getChunkStatus(chunk: FileChunk): string {
    return this.isHealthy(chunk) ? 'Healthy' : 'Under-replicated';
  }
}
