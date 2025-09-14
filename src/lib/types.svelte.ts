export class TodoItem {
  id: number;
  text: string;
  completed = $state(false);
  createdAt: Date;
  editing = $state(false);
  editText = $state("");
  priority = $state(0);
  dueDate = $state<Date | null>(null);

  constructor(text: string, priority: number, id = Date.now()) {
    this.id = id;
    this.text = text;
    this.priority = priority;
    this.createdAt = new Date();
  }
  toggle = () => (this.completed = !this.completed);
  startEdit = () => {
    this.editing = true;
    this.editText = this.text;
  };
  saveEdit = (): boolean => {
    if (this.editText.trim()) {
      this.text = this.editText.trim();
      this.editing = false;
      return true;
    } else {
      this.editing = false;
      return false;
    }
  };
  cancelEdit = () => {
    this.editing = false;
  };
  cyclePriority = () => {
    this.priority = (this.priority + 1) % 3;
  };
}

export class Folder {
  id = Date.now() + Math.random();
  name = $state("New Folder");
  todos = $state<TodoItem[]>([]);
  editing = $state(false);
  editText = $state("");

  constructor(name: string) {
    this.name = name;
  }

  startEdit = () => {
    this.editing = true;
    this.editText = this.name;
  };

  saveEdit = (): boolean => {
    if (this.editText.trim()) {
      this.name = this.editText.trim();
      this.editing = false;
      return true;
    } else {
      this.editing = false;
      return false;
    }
  };

  cancelEdit = () => {
    this.editing = false;
  };
}
