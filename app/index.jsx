import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const SEVERITY_COLORS = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#16a34a',
};

function getSeverityColor(severity) {
  return SEVERITY_COLORS[severity?.toLowerCase()] ?? '#6b7280';
}

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function IncidentCard({ incident }) {
  const severity = incident.aiAnalysis?.severity;
  const severityColor = getSeverityColor(severity);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.equipmentId}>{incident.equipmentId || '—'}</Text>
          <Text style={styles.equipmentType}>{incident.equipmentType || '—'}</Text>
        </View>
        {severity ? (
          <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
            <Text style={styles.severityText}>{severity.toUpperCase()}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardRow}>
        <Text style={styles.cardMeta}>
          <Text style={styles.cardMetaLabel}>Location: </Text>
          {incident.location || '—'}
        </Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.cardMeta}>
          <Text style={styles.cardMetaLabel}>Reported by: </Text>
          {incident.reportedBy || '—'}
        </Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.cardMeta}>
          <Text style={styles.cardMetaLabel}>Date: </Text>
          {formatDate(incident.createdAt)}
        </Text>
      </View>
    </View>
  );
}

export default function IncidentsScreen() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchIncidents({ isRefresh = false } = {}) {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch('http://10.0.2.2:3001/api/v1/incidents');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data = await response.json();
      setIncidents(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Failed to fetch incidents:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchIncidents();
    }, [])
  );

  function handleRefresh() {
    fetchIncidents({ isRefresh: true });
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, incidents.length === 0 && styles.contentCentered]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#2563eb" />
      }
    >
      <Text style={styles.screenTitle}>Incidents</Text>

      {incidents.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No incidents yet</Text>
        </View>
      ) : (
        incidents.map((incident, index) => (
          <IncidentCard key={incident._id ?? incident.id ?? index} incident={incident} />
        ))
      )}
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
  contentCentered: {
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },
  equipmentId: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  equipmentType: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  severityBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginVertical: 12,
  },
  cardRow: {
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 13,
    color: '#374151',
  },
  cardMetaLabel: {
    fontWeight: '600',
    color: '#111827',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9ca3af',
    fontWeight: '500',
  },
});
