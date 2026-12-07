import React from 'react';
import DirectMessagesPanel from '../../components/chat/DirectMessagesPanel';

const AttendeeMessages = () => (
  <DirectMessagesPanel
    title="Exhibitor Inquiries & Live Chat"
    subtitle="Direct real-time channel with booth exhibitors and organizers."
    emptyHint="No conversations yet. Message an exhibitor from the directory."
  />
);

export default AttendeeMessages;
