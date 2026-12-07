import React from 'react';
import DirectMessagesPanel from '../../components/chat/DirectMessagesPanel';

const ExhibitorMessages = () => (
  <DirectMessagesPanel
    title="Booth Inquiries & Messaging"
    subtitle="Communicate in real time with interested event delegates and show organizers."
    emptyHint="No attendee inquiries yet. Incoming messages appear here live."
  />
);

export default ExhibitorMessages;
