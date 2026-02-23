import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Incidents',
          tabBarLabel: 'Home',
        }}
      />
      <Tabs.Screen
        name="new-incident"
        options={{
          title: 'New Incident',
          tabBarLabel: 'Report',
        }}
      />
      <Tabs.Screen
        name="incidents"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}