
import { TeamProfile, SponsorSlide, ScheduledMatch } from '../types';

const DB_NAME = 'ArenaControlDB';
const DB_VERSION = 2;
const STORE_TEAMS = 'teams';
const STORE_SPONSORS = 'sponsors';
const STORE_MATCHES = 'matches';

class StorageService {
  private db: IDBDatabase | null = null;
  private channel: BroadcastChannel;
  private listeners: ((type: 'TEAMS' | 'SPONSORS' | 'MATCHES') => void)[] = [];

  constructor() {
    this.channel = new BroadcastChannel('arena_storage_sync');
    this.channel.onmessage = (event) => {
      if (event.data?.type) {
        this.listeners.forEach(cb => cb(event.data.type));
      }
    };
  }

  private async openDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => reject("IndexedDB error: " + (event.target as any).error);

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_TEAMS)) {
          db.createObjectStore(STORE_TEAMS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SPONSORS)) {
          db.createObjectStore(STORE_SPONSORS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MATCHES)) {
          db.createObjectStore(STORE_MATCHES, { keyPath: 'id' });
        }
      };
    });
  }

  private notifyChange(type: 'TEAMS' | 'SPONSORS' | 'MATCHES') {
    this.channel.postMessage({ type });
    // Notify local listeners immediately
    this.listeners.forEach(cb => cb(type));
  }

  public onDataChange(callback: (type: 'TEAMS' | 'SPONSORS' | 'MATCHES') => void) {
    this.listeners.push(callback);
  }

  // --- TEAMS CRUD ---

  async saveTeam(team: TeamProfile): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_TEAMS], 'readwrite');
      const store = transaction.objectStore(STORE_TEAMS);
      const request = store.put(team);

      request.onsuccess = () => {
        this.notifyChange('TEAMS');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getTeams(): Promise<TeamProfile[]> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_TEAMS], 'readonly');
      const store = transaction.objectStore(STORE_TEAMS);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as TeamProfile[]);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTeam(id: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_TEAMS], 'readwrite');
      const store = transaction.objectStore(STORE_TEAMS);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.notifyChange('TEAMS');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  // --- SPONSORS CRUD ---

  async saveSponsor(sponsor: SponsorSlide): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_SPONSORS], 'readwrite');
      const store = transaction.objectStore(STORE_SPONSORS);
      const request = store.put(sponsor);

      request.onsuccess = () => {
        this.notifyChange('SPONSORS');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getSponsors(): Promise<SponsorSlide[]> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_SPONSORS], 'readonly');
      const store = transaction.objectStore(STORE_SPONSORS);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as SponsorSlide[]);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteSponsor(id: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_SPONSORS], 'readwrite');
      const store = transaction.objectStore(STORE_SPONSORS);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.notifyChange('SPONSORS');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  // --- HELPER: Clears store (for "Empty Roll" feature) ---
  async deleteSponsorsByRollId(rollId: number): Promise<void> {
    const all = await this.getSponsors();
    const toDelete = all.filter(s => s.rollId === rollId);

    const db = await this.openDB();
    const transaction = db.transaction([STORE_SPONSORS], 'readwrite');
    const store = transaction.objectStore(STORE_SPONSORS);

    return new Promise((resolve, reject) => {
      let completed = 0;
      if (toDelete.length === 0) { resolve(); return; }

      toDelete.forEach(item => {
        store.delete(item.id);
        completed++;
        if (completed === toDelete.length) {
          this.notifyChange('SPONSORS');
          resolve();
        }
      });

      transaction.onerror = () => reject(transaction.error);
    });
  }

  // --- MATCHES CRUD ---

  async saveMatch(match: ScheduledMatch): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_MATCHES], 'readwrite');
      const store = transaction.objectStore(STORE_MATCHES);
      const request = store.put(match);

      request.onsuccess = () => {
        this.notifyChange('MATCHES');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getMatches(): Promise<ScheduledMatch[]> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_MATCHES], 'readonly');
      const store = transaction.objectStore(STORE_MATCHES);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as ScheduledMatch[]);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteMatch(id: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_MATCHES], 'readwrite');
      const store = transaction.objectStore(STORE_MATCHES);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.notifyChange('MATCHES');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }
}


export const storageService = new StorageService();
