import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Network, NETWORKS } from '@/constants/networks';
import { Colors } from '@/constants/colors';

interface NetworkSelectorProps {
  selected: string | null;
  onSelect: (network: Network) => void;
}

export function NetworkSelector({ selected, onSelect }: NetworkSelectorProps) {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      contentContainerClassName="flex-row gap-2 py-1"
    >
      {NETWORKS.map(network => {
        const isSelected = selected === network.id;
        
        return (
          <TouchableOpacity
            key={network.id}
            onPress={() => onSelect(network)}
            activeOpacity={0.85}
            className={`flex-row items-center gap-1.5 px-4 py-2.5 rounded-full border-[1.5px] ${
              isSelected ? 'border-black/10' : 'border-transparent'
            }`}
            style={{ 
              backgroundColor: isSelected ? network.bgColor : Colors.surfaceSecondary 
            }}
          >
            <View 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: network.bgColor }} 
            />
            
            <Text
              className={`text-sm ${isSelected ? 'font-semibold' : 'font-medium'}`}
              style={{ 
                color: isSelected ? network.color : Colors.textSecondary 
              }}
            >
              {network.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}