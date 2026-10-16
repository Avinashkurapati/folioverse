// Browser File System Access API Engine for Local File Generation & Live Sync

export interface LocalFolderSyncState {
  isSupported: boolean;
  hasHandle: boolean;
  folderName: string | null;
  lastSyncedAt: string | null;
  syncedFilesCount: number;
  syncing: boolean;
  error: string | null;
}

let directoryHandle: any = null;

export const localFileSystem = {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
  },

  async pickDirectory(): Promise<{ success: boolean; folderName: string; handle: any }> {
    if (!this.isSupported()) {
      throw new Error(
        'The File System Access API is not supported in this browser. Please use Google Chrome, Microsoft Edge, or a Chromium-based browser for live local syncing.'
      );
    }

    try {
      // @ts-ignore
      directoryHandle = await window.showDirectoryPicker({
        id: 'folioverse-project-root',
        mode: 'readwrite',
      });

      return {
        success: true,
        folderName: directoryHandle.name,
        handle: directoryHandle,
      };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error('Folder selection was cancelled.');
      }
      throw err;
    }
  },

  getDirectoryHandle(): any {
    return directoryHandle;
  },

  setDirectoryHandle(handle: any) {
    directoryHandle = handle;
  },

  // Write a file directly into local directory (supporting subdirectories e.g. config/site.json)
  async writeFile(filePath: string, content: string): Promise<void> {
    if (!directoryHandle) {
      throw new Error('No local folder selected. Please select a project folder first.');
    }

    const parts = filePath.split('/');
    let currentDirHandle = directoryHandle;

    // Traverse or create nested directories
    for (let i = 0; i < parts.length - 1; i++) {
      const dirName = parts[i];
      currentDirHandle = await currentDirHandle.getDirectoryHandle(dirName, { create: true });
    }

    const fileName = parts[parts.length - 1];
    const fileHandle = await currentDirHandle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
  },

  // Write all generated project files directly to the chosen local directory
  async writeAllFiles(fileMap: Record<string, string>): Promise<{ totalFiles: number }> {
    if (!directoryHandle) {
      throw new Error('No local folder selected');
    }

    let count = 0;
    for (const [filePath, content] of Object.entries(fileMap)) {
      await this.writeFile(filePath, content);
      count++;
    }

    return { totalFiles: count };
  },
};
