import { useCallback, useMemo, useState } from 'react';
import { useEquipmentStore } from '../store/useEquipmentStore';
import { useToastStore } from '../store/useToastStore';
import { getErrorMessage } from '../utils/apiHelper';
import { useFetch } from './useFetch';

export const useEquipmentCrud = () => {
  const equipments = useEquipmentStore((state) => state.equipments);
  const categories = useEquipmentStore((state) => state.categories);
  const isSubmitting = useEquipmentStore((state) => state.isSubmitting);
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments);
  const createEquipment = useEquipmentStore((state) => state.createEquipment);
  const updateEquipment = useEquipmentStore((state) => state.updateEquipment);
  const deleteEquipment = useEquipmentStore((state) => state.deleteEquipment);
  const showToast = useToastStore((state) => state.showToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [deletingEquipment, setDeletingEquipment] = useState(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const loadEquipments = useCallback(async () => {
    await fetchEquipments();
  }, [fetchEquipments]);
  const { isLoading, error, refetch } = useFetch(loadEquipments);

  const filteredEquipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return equipments.filter((item) => {
      const matchesCategory =
        selectedCategoryId === 'all' || String(item.category_id) === selectedCategoryId;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.unit_code.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [equipments, searchQuery, selectedCategoryId]);

  const handleOpenCreate = () => {
    setEditingEquipment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (equipment) => {
    setEditingEquipment(equipment);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEquipment(null);
  };

  const handleSubmitForm = async (payload) => {
    try {
      const isEditing = Boolean(editingEquipment?.id);
      if (isEditing) {
        await updateEquipment(editingEquipment.id, payload);
      } else {
        await createEquipment(payload);
      }
      showToast({
        type: 'success',
        title: isEditing ? 'Berhasil diubah' : 'Berhasil ditambahkan',
        message: `Data "${payload.name}" telah disimpan.`,
      });
      handleCloseForm();
    } catch (err) {
      showToast({ type: 'error', title: 'Gagal menyimpan', message: getErrorMessage(err) });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEquipment) return;
    try {
      await deleteEquipment(deletingEquipment.id);
      showToast({
        type: 'success',
        title: 'Alat dihapus',
        message: `"${deletingEquipment.name}" telah dihapus dari daftar.`,
      });
      setDeletingEquipment(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Gagal menghapus', message: getErrorMessage(err) });
    }
  };

  const handleUseRecommendation = (item) => {
    setIsAiModalOpen(false);
    setEditingEquipment({
      unit_code: item.unit_code,
      name: item.equipment_name,
      stock: item.recommended_qty,
      condition: 'Baik',
    });
    setIsFormOpen(true);
    showToast({
      type: 'info',
      title: 'Form diisi dari AI',
      message: `Lengkapi kategori atau foto untuk "${item.equipment_name}".`,
    });
  };

  return {
    categories,
    filteredEquipments,
    isLoading,
    isSubmitting,
    error,
    searchQuery,
    selectedCategoryId,
    isFormOpen,
    editingEquipment,
    deletingEquipment,
    isAiModalOpen,
    setSearchQuery,
    setSelectedCategoryId,
    setDeletingEquipment,
    setIsAiModalOpen,
    refetch,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleSubmitForm,
    handleConfirmDelete,
    handleUseRecommendation,
  };
};
