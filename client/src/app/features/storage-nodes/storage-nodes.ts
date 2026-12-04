import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';

interface StorageNode {
  id: number;
  name: string;
  ip: string;
  port: number;
  status: 'Online' | 'Offline' | 'Degraded';
  capacity: number;
  used: number;
  cpu: number;
  memory: number;
  chunks: number;
  lastHeartbeat: string;
}

@Component({
  selector: 'app-storage-nodes',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './storage-nodes.html',
  styleUrl: './storage-nodes.css',
})
export class StorageNodes {
  nodes: StorageNode[] = [
    {
      id: 1,
      name: 'Storage Node 01',
      ip: '192.168.1.101',
      port: 8081,
      status: 'Online',
      capacity: 2000,
      used: 1240,
      cpu: 32,
      memory: 58,
      chunks: 428,
      lastHeartbeat: 'Just now',
    },
    {
      id: 2,
      name: 'Storage Node 02',
      ip: '192.168.1.102',
      port: 8082,
      status: 'Online',
      capacity: 2000,
      used: 980,
      cpu: 45,
      memory: 64,
      chunks: 392,
      lastHeartbeat: 'Just now',
    },
    {
      id: 3,
      name: 'Storage Node 03',
      ip: '192.168.1.103',
      port: 8083,
      status: 'Online',
      capacity: 2000,
      used: 1560,
      cpu: 28,
      memory: 48,
      chunks: 516,
      lastHeartbeat: 'Just now',
    },
    {
      id: 4,
      name: 'Storage Node 04',
      ip: '192.168.1.104',
      port: 8084,
      status: 'Online',
      capacity: 2000,
      used: 870,
      cpu: 21,
      memory: 42,
      chunks: 324,
      lastHeartbeat: 'Just now',
    },
    {
      id: 5,
      name: 'Storage Node 05',
      ip: '192.168.1.105',
      port: 8085,
      status: 'Online',
      capacity: 2000,
      used: 1350,
      cpu: 56,
      memory: 71,
      chunks: 448,
      lastHeartbeat: 'Just now',
    },
  ];

  selectedNode: StorageNode | null = null;

  get totalNodes(): number {
    return this.nodes.length;
  }

  get onlineNodes(): number {
    return this.nodes.filter((n) => n.status === 'Online').length;
  }

  get offlineNodes(): number {
    return this.nodes.filter((n) => n.status === 'Offline').length;
  }

  get degradedNodes(): number {
    return this.nodes.filter((n) => n.status === 'Degraded').length;
  }

  get totalChunks(): number {
    return this.nodes.reduce((sum, n) => sum + n.chunks, 0);
  }

  get totalCapacity(): number {
    return this.nodes.reduce((sum, n) => sum + n.capacity, 0);
  }

  get totalUsed(): number {
    return this.nodes.reduce((sum, n) => sum + n.used, 0);
  }

  get clusterUtilization(): number {
    return this.totalCapacity ? Math.round((this.totalUsed / this.totalCapacity) * 100) : 0;
  }

  get averageCpu(): number {
    const active = this.nodes.filter((n) => n.status !== 'Offline');

    if (!active.length) return 0;

    return Math.round(active.reduce((sum, n) => sum + n.cpu, 0) / active.length);
  }

  get averageMemory(): number {
    const active = this.nodes.filter((n) => n.status !== 'Offline');

    if (!active.length) return 0;

    return Math.round(active.reduce((sum, n) => sum + n.memory, 0) / active.length);
  }

  get onlineNodeList(): StorageNode[] {
    return this.nodes.filter((n) => n.status === 'Online');
  }

  selectNode(node: StorageNode): void {
    this.selectedNode = node;
  }

  closeDetails(): void {
    this.selectedNode = null;
  }

  toggleNode(node: StorageNode): void {
    if (node.status === 'Online') {
      node.status = 'Offline';
      node.lastHeartbeat = 'No heartbeat';
    } else {
      node.status = 'Online';
      node.lastHeartbeat = 'Just now';
    }
  }

  getUsage(node: StorageNode): number {
    return Math.round((node.used / node.capacity) * 100);
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  getHeartbeat(node: StorageNode): string {
    return node.status === 'Offline' ? 'No heartbeat' : node.lastHeartbeat;
  }
}
