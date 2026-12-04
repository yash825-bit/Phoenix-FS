import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class Analytics {
  selectedPeriod = '24 Hours';

  // Storage statistics
  totalCapacity = 50;
  usedStorage = 34.2;
  availableStorage = 15.8;

  totalFiles = 1284;
  totalChunks = 2108;
  totalReplicas = 2568;

  get storagePercentage(): number {
    return Number(((this.usedStorage / this.totalCapacity) * 100).toFixed(1));
  }

  // Storage node distribution
  nodes = [
    { id: 1, name: 'Node 01', used: 8.2, capacity: 10, status: 'Online' },
    { id: 2, name: 'Node 02', used: 7.4, capacity: 10, status: 'Online' },
    { id: 3, name: 'Node 03', used: 6.9, capacity: 10, status: 'Online' },
    { id: 4, name: 'Node 04', used: 6.1, capacity: 10, status: 'Online' },
    { id: 5, name: 'Node 05', used: 5.6, capacity: 10, status: 'Online' },
  ];

  get nodePercentages(): number[] {
    return this.nodes.map((node) => Number(((node.used / node.capacity) * 100).toFixed(1)));
  }

  // Throughput chart data (MB/s)
  throughput = [
    { time: '00:00', upload: 35, download: 55 },
    { time: '04:00', upload: 48, download: 70 },
    { time: '08:00', upload: 65, download: 90 },
    { time: '12:00', upload: 82, download: 105 },
    { time: '16:00', upload: 55, download: 85 },
    { time: '20:00', upload: 95, download: 120 },
    { time: '24:00', upload: 72, download: 100 },
  ];

  maxThroughput = 130;

  // Replication statistics
  healthyReplicas = 2490;
  unhealthyReplicas = 78;

  get replicaHealth(): number {
    return Number(((this.healthyReplicas / this.totalReplicas) * 100).toFixed(1));
  }

  // Fault statistics
  totalFailures = 12;
  successfulRecoveries = 11;
  pendingRecoveries = 1;

  // Recent events
  recentEvents = [
    {
      id: 1,
      type: 'RECOVERY',
      message: 'Replica successfully restored on Node 03',
      time: '10:42 AM',
    },
    {
      id: 2,
      type: 'FAILURE',
      message: 'Heartbeat timeout detected on Node 04',
      time: '09:35 AM',
    },
    {
      id: 3,
      type: 'REPLICATION',
      message: 'New replica created for CH-104',
      time: '08:20 AM',
    },
    {
      id: 4,
      type: 'UPLOAD',
      message: 'New file distributed across storage cluster',
      time: '07:15 AM',
    },
  ];

  changePeriod(period: string): void {
    this.selectedPeriod = period;
  }
}
