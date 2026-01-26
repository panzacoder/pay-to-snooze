import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { formatCurrency } from '../utils';

interface ApplePaySheetProps {
  visible: boolean;
  amount: number;
  onPay: () => void;
  onCancel: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const ApplePaySheet: React.FC<ApplePaySheetProps> = ({
  visible,
  amount,
  onPay,
  onCancel,
}) => {
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handlePay = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onPay();
  };

  const handleCancel = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCancel();
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View 
        style={[
          styles.backdrop,
          { opacity: backdropAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }
        ]}
      >
        <TouchableOpacity style={styles.backdropTouch} onPress={handleCancel} />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.container,
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        <View style={styles.handle} />
        
        <View style={styles.header}>
          <Text style={styles.headerText}>Alarm</Text>
        </View>

        <View style={styles.paymentCard}>
          <View style={styles.applePayRow}>
            <Text style={styles.appleLogo}></Text>
            <Text style={styles.payWith}>Pay with</Text>
          </View>
          
          <Text style={styles.amount}>{formatCurrency(amount)}</Text>
          
          <View style={styles.descriptionRow}>
            <Text style={styles.descriptionLabel}>Description</Text>
            <Text style={styles.descriptionValue}>Snooze Alarm</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.payButton}
          onPress={handlePay}
          activeOpacity={0.8}
        >
          <Text style={styles.appleLogo}></Text>
          <Text style={styles.payButtonText}>Pay</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={handleCancel}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  backdropTouch: {
    flex: 1,
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#F2F2F7',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
  },
  handle: {
    width: 36,
    height: 5,
    backgroundColor: '#C7C7CC',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  header: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#C6C6C8',
  },
  headerText: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    color: '#000',
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  applePayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  appleLogo: {
    fontSize: 20,
    marginRight: 6,
    color: '#000',
  },
  payWith: {
    fontSize: 17,
    color: '#000',
    fontWeight: '400',
  },
  amount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
    marginVertical: 20,
    letterSpacing: -1,
  },
  descriptionRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
    paddingTop: 16,
  },
  descriptionLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
  },
  descriptionValue: {
    fontSize: 17,
    color: '#000',
    fontWeight: '500',
  },
  payButton: {
    backgroundColor: '#000',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 4,
  },
  cancelButton: {
    marginTop: 12,
    paddingVertical: 12,
  },
  cancelText: {
    fontSize: 17,
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: '500',
  },
});
