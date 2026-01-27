import { View, Text, StyleSheet } from 'react-native';

export default function ShameScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Shame Report</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 24,
  },
});
