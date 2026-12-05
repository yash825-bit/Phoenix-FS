import { Component } from '@angular/core';
import { FileExplorer } from './features/files/file-explorer';
import { CommonModule } from '@angular/common';
import { StorageNodes } from './features/storage-nodes/storage-nodes';
import { Replication } from './features/replication/replication';
import { FaultRecovery } from './features/fault-recovery/fault-recovery';
import { Analytics } from './features/analytics/analytics';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FileExplorer,
    StorageNodes,
    Replication,
    FaultRecovery,
    Analytics,
    FormsModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // activePage = 'Overview';
  activePage = 'File Explorer';

  isProfileMenuOpen = false;

  navigation = [
    // { name: 'Overview', icon: '◫' },
    { name: 'File Explorer', icon: '▤' },
    // { name: 'Storage Nodes', icon: '▦' },
    // { name: 'Replication', icon: '⧉' },
    // { name: 'Fault Recovery', icon: '⟳' },
    // { name: 'Analytics', icon: '▥' },
  ];

  selectPage(page: string) {
    this.activePage = page;
    this.isProfileMenuOpen = false;
    this.isNotificationsOpen = false;
  }

  toggleProfileMenu() {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
    this.isNotificationsOpen = false;
  }

  closeProfileMenu() {
    this.isProfileMenuOpen = false;
  }

  isNotificationsOpen = false;

  notifications = [
    {
      id: 1,
      title: 'Storage node connected',
      message: 'Storage Node 01 is online.',
      time: 'Just now',
      type: 'success',
      read: false,
    },
    {
      id: 2,
      title: 'Replication completed',
      message: 'Replica synchronization completed successfully.',
      time: '5 min ago',
      type: 'replication',
      read: false,
    },
    {
      id: 3,
      title: 'New file uploaded',
      message: 'project-documentation.docx was uploaded.',
      time: '12 min ago',
      type: 'upload',
      read: false,
    },
    {
      id: 4,
      title: 'Node heartbeat received',
      message: 'Storage Node 03 responded successfully.',
      time: '20 min ago',
      type: 'success',
      read: true,
    },
    {
      id: 5,
      title: 'Replica requires attention',
      message: 'One chunk is currently under-replicated.',
      time: '35 min ago',
      type: 'warning',
      read: false,
    },
  ];

  get unreadCount() {
    return this.notifications.filter((n) => !n.read).length;
  }

  toggleNotifications() {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    this.isProfileMenuOpen = false;
  }

  markAsRead(id: number) {
    this.notifications = this.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  }

  markAllAsRead() {
    this.notifications = this.notifications.map((n) => ({
      ...n,
      read: true,
    }));
  }

  isSearchOpen = false;
  searchTerm = '';

  searchItems = [
    {
      title: 'research-paper.pdf',
      description: '12.4 MB · 3 chunks · 3 replicas',
      type: 'File',
      page: 'File Explorer',
    },
    {
      title: 'project-backup.zip',
      description: '850 MB · 2 chunks',
      type: 'File',
      page: 'File Explorer',
    },
    {
      title: 'database-schema.sql',
      description: '420 KB · 2 chunks',
      type: 'File',
      page: 'File Explorer',
    },
    {
      title: 'project-documentation.docx',
      description: '1.8 MB · Stored file',
      type: 'File',
      page: 'File Explorer',
    },
    {
      title: 'Storage Node 01',
      description: '192.168.1.101 · Online',
      type: 'Node',
      page: 'Storage Nodes',
    },
    {
      title: 'Storage Node 02',
      description: '192.168.1.102 · Online',
      type: 'Node',
      page: 'Storage Nodes',
    },
    {
      title: 'Storage Node 03',
      description: '192.168.1.103 · Online',
      type: 'Node',
      page: 'Storage Nodes',
    },
    {
      title: 'CH-006',
      description: 'database-schema.sql · 3 replicas',
      type: 'Chunk',
      page: 'Replication',
    },
  ];

  get filteredSearchItems() {
    const query = this.searchTerm.trim().toLowerCase();

    if (!query) return [];

    return this.searchItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query),
    );
  }

  toggleSearch() {
    this.isSearchOpen = !this.isSearchOpen;
    this.isProfileMenuOpen = false;
    this.isNotificationsOpen = false;

    if (!this.isSearchOpen) {
      this.searchTerm = '';
    }
  }

  closeSearch() {
    this.isSearchOpen = false;
    this.searchTerm = '';
  }

  openSearchResult(page: string) {
    this.selectPage(page);
    this.closeSearch();
  }
  isSidebarCollapsed = false;

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
