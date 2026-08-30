import { useNavigate } from 'react-router-dom';
import { EditProfileModal } from '@/components/deepstudy/EditProfileModal';

export const EditProfilePage = () => {
  const navigate = useNavigate();

  return (
    <EditProfileModal
      isOpen={true}
      onClose={() => navigate('/profile')}
      onOpenPublicProfile={() => navigate('/profile')}
    />
  );
};
