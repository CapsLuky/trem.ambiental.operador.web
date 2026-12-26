export class TableFilter<T extends object> {
  private filters = new Map<string, string>();
  private source: T[] = [];
  rows: T[] = [];

  set data(rows: T[]) {
    this.source = rows;
    this.apply();
  }

  change(field: string, value: string) {
    this.filters.set(field, value.toLocaleLowerCase('pt-BR'));
    this.apply();
  }

  date(field: string, iso: string) {
    this.change(field, iso);
  }

  private apply() {
    this.rows = this.source.filter(row =>
      Array.from(this.filters).every(([field, query]) =>
        String(row[field as keyof T] ?? '').replace(/^(\d{2})\/(\d{2})\/(\d{4})/, '$3-$2-$1').toLowerCase().includes(query)
      )
    );
  }
}
