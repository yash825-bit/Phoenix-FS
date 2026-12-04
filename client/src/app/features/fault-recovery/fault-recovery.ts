import { Component } from '@angular/core';

interface RecoveryNode {
  id: number;
  name: string;
  ip: string;
  online: boolean;
  heartbeat: string;
}

interface RecoveryReplica {
  nodeId: number;
  available: boolean;
}

interface RecoveryChunk {
  id: string;
  fileName: string;
  replicas: RecoveryReplica[];
}

interface RecoveryEvent {
  id: number;
  type: 'FAILURE' | 'RECOVERY' | 'REPAIR' | 'INFO';
  message: string;
  time: string;
}

@Component({
  selector: 'app-fault-recovery',
  standalone: true,
  imports: [],
  templateUrl: './fault-recovery.html',
  styleUrl: './fault-recovery.css',
})
export class FaultRecovery {
  replicationFactor = 3;

  nodes: RecoveryNode[] = [
    { id: 1, name: 'Node 01', ip: '192.168.1.101', online: true, heartbeat: '2 sec ago' },
    { id: 2, name: 'Node 02', ip: '192.168.1.102', online: true, heartbeat: '1 sec ago' },
    { id: 3, name: 'Node 03', ip: '192.168.1.103', online: true, heartbeat: '3 sec ago' },
    { id: 4, name: 'Node 04', ip: '192.168.1.104', online: true, heartbeat: '1 sec ago' },
    { id: 5, name: 'Node 05', ip: '192.168.1.105', online: true, heartbeat: '2 sec ago' },
  ];

  chunks: RecoveryChunk[] = [
    {
      id: 'CH-001',
      fileName: 'research-paper.pdf',
      replicas: [
        { nodeId: 1, available: true },
        { nodeId: 2, available: true },
        { nodeId: 3, available: true },
      ],
    },
    {
      id: 'CH-002',
      fileName: 'research-paper.pdf',
      replicas: [
        { nodeId: 2, available: true },
        { nodeId: 3, available: true },
        { nodeId: 4, available: true },
      ],
    },
    {
      id: 'CH-003',
      fileName: 'project-backup.zip',
      replicas: [
        { nodeId: 1, available: true },
        { nodeId: 4, available: true },
        { nodeId: 5, available: true },
      ],
    },
    {
      id: 'CH-004',
      fileName: 'project-backup.zip',
      replicas: [
        { nodeId: 2, available: true },
        { nodeId: 3, available: true },
        { nodeId: 5, available: true },
      ],
    },
    {
      id: 'CH-005',
      fileName: 'database-schema.sql',
      replicas: [
        { nodeId: 1, available: true },
        { nodeId: 3, available: true },
        { nodeId: 5, available: true },
      ],
    },
    {
      id: 'CH-006',
      fileName: 'database-schema.sql',
      replicas: [
        { nodeId: 2, available: true },
        { nodeId: 4, available: true },
        { nodeId: 5, available: true },
      ],
    },
  ];

  events: RecoveryEvent[] = [
    {
      id: 1,
      type: 'INFO',
      message: 'Cluster initialized. All storage nodes operational.',
      time: new Date().toLocaleTimeString(),
    },
  ];

  private nextEventId = 2;

  get onlineNodes(): number {
    return this.nodes.filter((node) => node.online).length;
  }

  get failedNodes(): number {
    return this.nodes.filter((node) => !node.online).length;
  }

  get totalChunks(): number {
    return this.chunks.length;
  }

  get healthyChunks(): number {
    return this.chunks.filter((chunk) => this.isChunkHealthy(chunk)).length;
  }

  get affectedChunks(): number {
    return this.chunks.filter((chunk) => !this.isChunkHealthy(chunk)).length;
  }

  get totalReplicas(): number {
    return this.chunks.reduce((sum, chunk) => sum + chunk.replicas.length, 0);
  }

  get clusterHealth(): number {
    if (this.nodes.length === 0) return 100;

    return Math.round((this.onlineNodes / this.nodes.length) * 100);
  }

  get healthyChunkPercentage(): number {
    if (this.totalChunks === 0) return 100;

    return Math.round((this.healthyChunks / this.totalChunks) * 100);
  }

  getNodeName(nodeId: number): string {
    return this.nodes.find((node) => node.id === nodeId)?.name ?? 'Unknown Node';
  }

  getAvailableReplicas(chunk: RecoveryChunk): number {
    return chunk.replicas.filter((replica) => {
      const node = this.nodes.find((n) => n.id === replica.nodeId);

      return replica.available && !!node?.online;
    }).length;
  }

  isChunkHealthy(chunk: RecoveryChunk): boolean {
    return this.getAvailableReplicas(chunk) >= this.replicationFactor;
  }

  addEvent(type: RecoveryEvent['type'], message: string): void {
    this.events.unshift({
      id: this.nextEventId++,
      type,
      message,
      time: new Date().toLocaleTimeString(),
    });

    this.events = this.events.slice(0, 30);
  }

  simulateFailure(node: RecoveryNode): void {
    if (!node.online) return;

    node.online = false;
    node.heartbeat = 'Unavailable';

    // All replicas stored on this node become unavailable.
    this.chunks.forEach((chunk) => {
      chunk.replicas.forEach((replica) => {
        if (replica.nodeId === node.id) {
          replica.available = false;
        }
      });
    });

    this.addEvent('FAILURE', `${node.name} heartbeat lost. Node marked offline.`);

    this.addEvent('INFO', `Failure detection completed for ${node.name}.`);
  }

  restoreNode(node: RecoveryNode): void {
    if (node.online) return;

    node.online = true;
    node.heartbeat = 'Just now';

    // Existing replicas on the recovered node become available again.
    this.chunks.forEach((chunk) => {
      chunk.replicas.forEach((replica) => {
        if (replica.nodeId === node.id) {
          replica.available = true;
        }
      });
    });

    this.addEvent('RECOVERY', `${node.name} is back online. Heartbeat restored.`);
  }

  repairChunk(chunk: RecoveryChunk): void {
    if (this.isChunkHealthy(chunk)) return;

    const existingNodeIds = chunk.replicas.map((replica) => replica.nodeId);

    const replacementNode = this.nodes.find(
      (node) => node.online && !existingNodeIds.includes(node.id),
    );

    if (!replacementNode) {
      this.addEvent('INFO', `No eligible replacement node available for ${chunk.id}.`);
      return;
    }

    chunk.replicas.push({
      nodeId: replacementNode.id,
      available: true,
    });

    this.addEvent(
      'REPAIR',
      `Replacement replica for ${chunk.id} placed on ${replacementNode.name}.`,
    );
  }

  repairAllChunks(): void {
    let repaired = 0;

    this.chunks.forEach((chunk) => {
      if (!this.isChunkHealthy(chunk)) {
        const before = this.getAvailableReplicas(chunk);

        this.repairChunk(chunk);

        if (this.getAvailableReplicas(chunk) > before) {
          repaired++;
        }
      }
    });

    if (repaired > 0) {
      this.addEvent('REPAIR', `${repaired} chunk(s) successfully repaired.`);
    } else {
      this.addEvent('INFO', 'No chunks could be repaired. Check available nodes.');
    }
  }

  simulateRandomFailure(): void {
    const availableNodes = this.nodes.filter((node) => node.online);

    if (availableNodes.length === 0) {
      this.addEvent('INFO', 'No online nodes available to simulate.');
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableNodes.length);

    this.simulateFailure(availableNodes[randomIndex]);
  }

  clearEvents(): void {
    this.events = [];
  }
}
