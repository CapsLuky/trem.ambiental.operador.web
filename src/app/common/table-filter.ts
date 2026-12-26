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
    this.change(field, iso.split("-").reverse().join("/"));
  }

  private apply() {
    this.rows = this.source.filter(row =>
      Array.from(this.filters).every(([field, query]) =>
        String(row[field as keyof T] ?? '').toLocaleLowerCase('pt-BR').includes(query)
      )
    );
  }
}
