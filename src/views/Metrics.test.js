import React from 'react';
import { render, screen, within } from '@folio/jest-config-stripes/testing-library/react';
import Metrics from './Metrics';
import metrics from '../../test/jest/data/metrics';

// The first cell of each body row is a row header (<th scope="row">), the rest are data cells
const cellTexts = (row) => [
  within(row).getByRole('rowheader'),
  ...within(row).getAllByRole('cell'),
].map(cell => cell.textContent);

const rowFor = (caption) => screen.getByText(`ui-inventory-import.metrics.${caption}`).closest('tr');

describe('Metrics', () => {
  it('renders a table with the metricsTable class', () => {
    render(<Metrics metrics={metrics} />);
    expect(screen.getByRole('table')).toHaveClass('metricsTable');
  });

  it('renders the column headers', () => {
    render(<Metrics metrics={metrics} />);
    const headers = screen.getAllByRole('columnheader').map(h => h.textContent);
    expect(headers).toEqual([
      'ui-inventory-import.metrics.column.instances',
      'ui-inventory-import.metrics.column.holdings',
      'ui-inventory-import.metrics.column.items',
    ]);
  });

  it('marks up headers with scope so screen readers can associate them with values', () => {
    render(<Metrics metrics={metrics} />);
    for (const header of screen.getAllByRole('columnheader')) {
      expect(header).toHaveAttribute('scope', 'col');
    }
    const rowHeaders = screen.getAllByRole('rowheader');
    expect(rowHeaders).toHaveLength(6);
    for (const header of rowHeaders) {
      expect(header).toHaveAttribute('scope', 'row');
    }
  });

  it('renders the rows in the expected order', () => {
    render(<Metrics metrics={metrics} />);
    const bodyRows = within(screen.getByRole('table').querySelector('tbody')).getAllByRole('row');
    expect(bodyRows.map(row => cellTexts(row)[0])).toEqual([
      'ui-inventory-import.metrics.incoming',
      'ui-inventory-import.metrics.created',
      'ui-inventory-import.metrics.updated',
      'ui-inventory-import.metrics.deleted',
      'ui-inventory-import.metrics.skipped-deletions',
      'ui-inventory-import.metrics.failed',
    ]);
  });

  const expectedRows = [
    // caption, [instance, holdings, items], explanation
    ['created', ['10', '20', '30'], 'CREATE/COMPLETED'],
    ['updated', ['5', '7', '9'], 'UPDATE/COMPLETED'],
    ['deleted', ['3', '2', '1'], 'DELETE/COMPLETED'],
    ['skipped-deletions', ['4', '6', '8'], 'DELETE/SKIPPED'],
    ['failed', ['3', '4', '4'], 'FAILED summed across all operations'],
    ['incoming', ['25', '39', '52'], 'sum of all the other rows'],
  ];

  for (const [caption, values, explanation] of expectedRows) {
    it(`renders the "${caption}" row from ${explanation}`, () => {
      render(<Metrics metrics={metrics} />);
      expect(cellTexts(rowFor(caption)).slice(1)).toEqual(values);
    });
  }

  it('ignores record types other than instance, holdings and item', () => {
    render(<Metrics metrics={metrics} />);
    expect(screen.queryByText('999')).not.toBeInTheDocument();
  });

  it('treats a missing operation as zero', () => {
    const partial = {
      metrics: {
        ...metrics.metrics,
        ITEM: {
          CREATE: { COMPLETED: 30, FAILED: 0, SKIPPED: 0 },
          UPDATE: { COMPLETED: 9 },
        },
      },
    };
    render(<Metrics metrics={partial} />);
    expect(cellTexts(rowFor('updated')).slice(1)).toEqual(['5', '7', '9']);
    expect(cellTexts(rowFor('deleted')).slice(1)).toEqual(['3', '2', '0']);
    // UPDATE has no FAILED status, so contributes zero
    expect(cellTexts(rowFor('failed')).slice(1)).toEqual(['3', '4', '0']);
    expect(cellTexts(rowFor('incoming')).slice(1)).toEqual(['25', '39', '39']);
  });

  it('renders a loading indicator instead of the table when metrics have not arrived', () => {
    const { container } = render(<Metrics metrics={undefined} />);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(container.querySelector('.spinner')).toBeInTheDocument();
  });

  it('treats a missing record type as all zeroes', () => {
    const { ITEM, ...withoutItems } = metrics.metrics; // eslint-disable-line no-unused-vars
    render(<Metrics metrics={{ metrics: withoutItems }} />);
    for (const caption of ['incoming', 'created', 'updated', 'deleted', 'skipped-deletions', 'failed']) {
      expect(cellTexts(rowFor(caption))[3]).toBe('0');
    }
  });
});
