import React from 'react';
import { useIntl } from 'react-intl';
import css from './Styles.css';

const Metrics = ({ metrics }) => {
  const intl = useIntl();

  const addMetricsAcrossOp = (metric, status) => {
    return Object.keys(metric).map(op => metric[op][status]).reduce((a, b) => a + b, 0);
  };

  const makeRow = (op, status) => {
    const entries = ['INSTANCE', 'HOLDINGS_RECORD', 'ITEM'];
    // We do not use INSTANCE_RELATIONSHIP or INSTANCE_TITLE_SUCCESSION
    const values = [];
    for (const type of entries) {
      if (op === '*') {
        values.push(addMetricsAcrossOp(metrics.metrics[type], status));
      } else {
        values.push(metrics.metrics[type]?.[op]?.[status]);
      }
    }
    return values;
  };

  const renderRow = (caption, values) => {
    return (
      <tr>
        <td>{intl.formatMessage({ id: `ui-inventory-import.metrics.${caption}` })}</td>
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
          <th>Instance</th>
          <th>Holdings</th>
          <th>Items</th>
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
