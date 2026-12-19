import Connection from '../models/Connection.js';

export const acceptedConnection = async (leftUserId, rightUserId) =>
  Connection.findOne({
    status: 'accepted',
    $or: [
      { requester: leftUserId, recipient: rightUserId },
      { requester: rightUserId, recipient: leftUserId },
    ],
  });
