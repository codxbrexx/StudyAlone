import { useNavigate } from 'react-router-dom';
import { SettingsModal } from './deepstudy/SettingsModal';

export function Settings() {
  const navigate = useNavigate();

  return (
    <SettingsModal
      isOpen={true}
      onClose={() => navigate(-1)}
    />
  );
}
