import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const EQUIPMENT_TYPES = [
  'UPS System',
  'Power Distribution Unit',
  'Thermal Management',
  'Generator',
];

export default function NewIncidentScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    equipmentId: '',
    equipmentType: '',
    location: '',
    description: '',
    reportedBy: '',
  });

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      const response = await fetch('http://10.0.2.2:3001/api/v1/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      Alert.alert('Analysis Complete', 'Incident has been submitted successfully.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.screenTitle}>New Incident</Text>

      <Text style={styles.label}>Equipment ID</Text>
      <TextInput
        style={styles.input}
        value={form.equipmentId}
        onChangeText={(v) => setField('equipmentId', v)}
        placeholder="Enter equipment ID"
        placeholderTextColor="#9ca3af"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Equipment Type</Text>
      <View style={styles.typeRow}>
        {EQUIPMENT_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.typeButton, form.equipmentType === type && styles.typeButtonSelected]}
            onPress={() => setField('equipmentType', type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.typeButtonText, form.equipmentType === type && styles.typeButtonTextSelected]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Location</Text>
      <TextInput
        style={styles.input}
        value={form.location}
        onChangeText={(v) => setField('location', v)}
        placeholder="Enter location"
        placeholderTextColor="#9ca3af"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.inputMultiline]}
        value={form.description}
        onChangeText={(v) => setField('description', v)}
        placeholder="Describe the incident"
        placeholderTextColor="#9ca3af"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Text style={styles.label}>Reported By</Text>
      <TextInput
        style={styles.input}
        value={form.reportedBy}
        onChangeText={(v) => setField('reportedBy', v)}
        placeholder="Your name"
        placeholderTextColor="#9ca3af"
      />

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Incident</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  inputMultiline: {
    minHeight: 96,
    paddingTop: 10,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  typeButtonSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  typeButtonText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  typeButtonTextSelected: {
    color: '#ffffff',
  },
  submitButton: {
    marginTop: 32,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
