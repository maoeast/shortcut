// Undo/Redo composable for managing edit operation history
// Maximum 10 operations tracked, in-memory only (cleared on edit mode exit)

export interface UndoOperation {
  type: 'move' | 'delete';
  timestamp: number;
  data: {
    // For move operations
    fromIndex?: number;
    toIndex?: number;
    // For delete operations
    deletedItem?: any;
    deletedAtIndex?: number;
  };
}

export interface UseUndoRedoReturn {
  push: (operation: UndoOperation) => void;
  undo: () => UndoOperation | null;
  redo: () => UndoOperation | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
  getLastOperation: () => UndoOperation | null;
}

const MAX_STACK_SIZE = 10;

export function useUndoRedo(): UseUndoRedoReturn {
  // Undo stack stores operations that can be undone
  const undoStack: UndoOperation[] = [];
  // Redo stack stores operations that can be redone
  const redoStack: UndoOperation[] = [];

  /**
   * Push a new operation to the undo stack
   * Clears redo stack (new operation invalidates redo history)
   * Limits stack to MAX_STACK_SIZE operations
   */
  function push(operation: UndoOperation): void {
    // Clear redo stack when new operation is performed
    redoStack.splice(0, redoStack.length);
    
    // Push to undo stack
    undoStack.push(operation);
    
    // Limit stack size - remove oldest operation if exceeds limit
    if (undoStack.length > MAX_STACK_SIZE) {
      undoStack.shift();
    }
  }

  /**
   * Undo the last operation
   * Returns the operation that was undone (for reversal by caller)
   */
  function undo(): UndoOperation | null {
    if (undoStack.length === 0) {
      return null;
    }
    
    const operation = undoStack.pop()!;
    redoStack.push(operation);
    
    return operation;
  }

  /**
   * Redo the last undone operation
   * Returns the operation that was redone (for re-application by caller)
   */
  function redo(): UndoOperation | null {
    if (redoStack.length === 0) {
      return null;
    }
    
    const operation = redoStack.pop()!;
    undoStack.push(operation);
    
    return operation;
  }

  /**
   * Check if undo is available
   */
  function canUndo(): boolean {
    return undoStack.length > 0;
  }

  /**
   * Check if redo is available
   */
  function canRedo(): boolean {
    return redoStack.length > 0;
  }

  /**
   * Clear both stacks (called on edit mode exit)
   */
  function clear(): void {
    undoStack.splice(0, undoStack.length);
    redoStack.splice(0, redoStack.length);
  }

  /**
   * Get the last operation without removing it from stack
   */
  function getLastOperation(): UndoOperation | null {
    if (undoStack.length === 0) {
      return null;
    }
    return undoStack[undoStack.length - 1];
  }

  return {
    push,
    undo,
    redo,
    canUndo,
    canRedo,
    clear,
    getLastOperation
  };
}
