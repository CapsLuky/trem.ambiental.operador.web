import { TableFilter } from './table-filter';

describe('Order and weighing filters', () => {
  it('combines Brazilian dates, case-insensitive text and flags across refreshes', () => {
    const table = new TableFilter<{ nome: string; data: string; cancelado: boolean }>();
    const entry = {nome: 'Lívia', data: '26/12/2026 13:20', cancelado: false};
    table.data = [entry, {...entry, nome:'Ana'}, {...entry, cancelado:true}];
    table.change('nome','LÍV');
    table.date('data','2026-12-26');
    table.change('cancelado','false');
    expect(table.rows).toEqual([entry]);
    table.data = [{...entry, data:'27/12/2026'}];
    expect(table.rows.length).toBe(0);
    table.date('data','');
    expect(table.rows.length).toBe(1);
  });
});
