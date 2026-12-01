import React from 'react';
import PropTypes from 'prop-types';
import { stripesConnect } from '@folio/stripes/core';
import FullJob from '../views/FullJob';
import packageInfo from '../../package';


const FullJobRoute = ({ resources, mutator }) => {
  const handleClose =
    () => mutator.query.update({ _path: `${packageInfo.stripes.route}/jobs` });

  return (
    <FullJob
      data={{
        record: resources.job.records[0],
        transformationPipeline: resources.transformationPipeline.records[0],
        metrics: resources.metrics.records[0],
        failedRecords: resources.failedRecords.records[0],
        logs: resources.logs.records[0],
      }}
      handlers={{
        onClose: handleClose,
        pause: () => mutator.pause.POST({}),
        resume: () => mutator.resume.POST({}),
        skip: () => mutator.skip.POST({}),
      }}
      updateQuery={mutator.query.update}
    />
  );
};


FullJobRoute.manifest = Object.freeze({
  query: {},
  job: {
    type: 'okapi',
    path: 'inventory-import/import-jobs/:{recId}',
  },
  transformationPipeline: {
    type: 'okapi',
    path: (_q, _p, _r, _l, props) => {
      const rec = props.resources?.job?.records?.[0];
      if (!rec) return {};
      return `inventory-import/transformations/${rec.transformation}`;
    },
  },
  logs: {
    type: 'okapi',
    path: 'inventory-import/job-logs?query=importJobId=:{recId} sortby timeStamp/sort.descending',
  },
  failedRecords: {
    type: 'okapi',
    path: 'inventory-import/failed-records?query=importJobId=:{recId}',
  },
  metrics: {
    type: 'okapi',
    path: 'inventory-import/metrics?query=importJobId=:{recId}',
  },
  pause: {
    type: 'okapi',
    path: (_qp, _pc, res) => {
      const channelId = res.job.records?.[0]?.channelId;
      if (channelId === undefined) return undefined;
      return `inventory-import/channels/${channelId}/pause-job`;
    },
    fetch: false,
    throwErrors: false,
  },
  resume: {
    type: 'okapi',
    path: (_qp, _pc, res) => {
      const channelId = res.job.records?.[0]?.channelId;
      if (channelId === undefined) return undefined;
      return `inventory-import/channels/${channelId}/resume-job`;
    },
    fetch: false,
    throwErrors: false,
  },
  skip: {
    type: 'okapi',
    path: (_qp, _pc, res) => {
      const channelId = res.job.records?.[0]?.channelId;
      if (channelId === undefined) return undefined;
      return `inventory-import/channels/${channelId}/resume-job?skipCurrentFile=true`;
    },
    fetch: false,
    throwErrors: false,
  },
});


FullJobRoute.propTypes = {
  resources: PropTypes.shape({
    job: PropTypes.shape({
      records: PropTypes.arrayOf(
        PropTypes.shape({}).isRequired,
      ).isRequired,
    }).isRequired,
    transformationPipeline: PropTypes.shape({
      records: PropTypes.arrayOf(
        PropTypes.shape({}).isRequired,
      ).isRequired,
    }).isRequired,
    failedRecords: PropTypes.shape({
      records: PropTypes.arrayOf(
        PropTypes.shape({}).isRequired,
      ).isRequired,
    }).isRequired,
    logs: PropTypes.shape({
      records: PropTypes.arrayOf(
        PropTypes.shape({}).isRequired,
      ).isRequired,
    }).isRequired,
  }).isRequired,
  mutator: PropTypes.shape({
    query: PropTypes.shape({
      update: PropTypes.func.isRequired,
    }).isRequired,
    pause: PropTypes.shape({
      POST: PropTypes.func.isRequired,
    }).isRequired,
    resume: PropTypes.shape({
      POST: PropTypes.func.isRequired,
    }).isRequired,
  }).isRequired,
  match: PropTypes.shape({
    params: PropTypes.shape({
      recId: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
};


export default stripesConnect(FullJobRoute);
export { FullJobRoute }; // For testing
