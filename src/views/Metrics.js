import React from 'react';
import { useIntl } from 'react-intl';
import { Loading } from '@folio/stripes/components';
import css from './Styles.css';

const Metrics = ({ metrics }) => {
  const intl = useIntl();

  // Metrics are fetched separately from the job or channel, so may not have arrived yet
  if (!metrics) return <Loading />;

  const addMetricsAcrossOp = (metric, status) => {
    // A record type may be absent altogether, e.g. if no items have been processed.
    // A status may also be missing from an operation; treat it as zero so the sum is not NaN.
    return Object.keys(metric ?? {}).map(op => metric[op][status] ?? 0).reduce((a, b) => a + b, 0);
  };

  const makeRow = (op, status) => {
    const entries = ['INSTANCE', 'HOLDINGS_RECORD', 'ITEM'];
    // We do not use INSTANCE_RELATIONSHIP or INSTANCE_TITLE_SUCCESSION
    const values = [];
    for (const type of entries) {
      if (op === '*') {
        values.push(addMetricsAcrossOp(metrics.metrics[type], status));
      } else {
        // The record type, operation or status may be missing; that means nothing happened, so
        // show zero, which also keeps the "incoming" total from becoming NaN.
        values.push(metrics.metrics[type]?.[op]?.[status] ?? 0);
      }
    }
    return values;
  };

  const renderRow = (caption, values) => {
    return (
      <tr>
        <th scope="row">{intl.formatMessage({ id: `ui-inventory-import.metrics.${caption}` })}</th>
        <td>{values[0]}</td>
        <td>{values[1]}</td>
        <td>{values[2]}</td>
      </tr>
    );
  };

  const rows = {
    created: makeRow('CREATE', 'COMPLETED'),
    updated: makeRow('UPDATE', 'COMPLETED'),
    deleted: makeRow('DELETE', 'COMPLETED'),
    skipped: makeRow('DELETE', 'SKIPPED'),
    failed: makeRow('*', 'FAILED'),
  };

  const incoming = Object.values(rows).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);

  return (
    <table className={css.metricsTable}>
      <thead>
        <tr>
          <td />
          <th scope="col">{intl.formatMessage({ id: 'ui-inventory-import.metrics.column.instances' })}</th>
          <th scope="col">{intl.formatMessage({ id: 'ui-inventory-import.metrics.column.holdings' })}</th>
          <th scope="col">{intl.formatMessage({ id: 'ui-inventory-import.metrics.column.items' })}</th>
        </tr>
      </thead>
      <tbody>
        {renderRow('incoming', incoming)}
        {renderRow('created', rows.created)}
        {renderRow('updated', rows.updated)}
        {renderRow('deleted', rows.deleted)}
        {renderRow('skipped-deletions', rows.skipped)}
        {renderRow('failed', rows.failed)}
      </tbody>
    </table>
  );
};

export default Metrics;
