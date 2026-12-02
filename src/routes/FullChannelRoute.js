import React from 'react';
import PropTypes from 'prop-types';
import { stripesConnect } from '@folio/stripes/core';
import FullChannel from '../views/FullChannel';


const FullChannelRoute = (props) => {
  const deleteRecord = () => props.mutator.channel.DELETE({ id: props.match.params.recId });

  return <FullChannel
    {...props}
    defaultWidth="fill"
    deleteRecord={deleteRecord}
  />;
};


FullChannelRoute.manifest = Object.freeze({
  query: {},
  channel: {
    type: 'okapi',
    path: 'inventory-import/channels/:{recId}',
    shouldRefresh: () => false,
  },
  metrics: {
    type: 'okapi',
    path: 'inventory-import/metrics?channelId=:{recId}',
  },
  transformationPipeline: {
    type: 'okapi',
    path: (_q, _p, _r, _l, props) => {
      const rec = props.resources?.channel?.records?.[0];
      if (!rec) return {};
      return `inventory-import/transformations/${rec.transformationId}`;
    },
  },
});


FullChannelRoute.propTypes = {
  resources: PropTypes.shape({
    channel: PropTypes.shape({
      records: PropTypes.arrayOf(
        PropTypes.shape({
          name: PropTypes.string.isRequired,
        }).isRequired,
      ).isRequired,
    }).isRequired,
  }).isRequired,
  mutator: PropTypes.shape({
    query: PropTypes.shape({
      update: PropTypes.func.isRequired,
    }).isRequired,
    channel: PropTypes.shape({
      DELETE: PropTypes.func.isRequired,
    }).isRequired,
  }).isRequired,
  match: PropTypes.shape({
    params: PropTypes.shape({
      recId: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired
};

export default stripesConnect(FullChannelRoute);
export { FullChannelRoute }; // For tests
