import { describe, it, expect, beforeEach } from 'vitest';
import { signal, computed } from '@angular/core';
import { DogService, DogBreed } from './dog.service';

describe('DogService', () => {
  describe('DogBreed Interface', () => {
    it('should have correct structure', () => {
      const breed: DogBreed = {
        name: 'Labrador',
        image_link: 'https://example.com/labrador.jpg',
        good_with_children: 5,
        good_with_other_dogs: 4,
        shedding: 3,
        grooming: 2,
        drooling: 1,
        coat_length: 2,
        good_with_strangers: 5,
        playfulness: 5,
        protectiveness: 3,
        trainability: 5,
        energy: 5,
        barking: 2,
        min_life_expectancy: 10,
        max_life_expectancy: 12,
        max_height_male: 60,
        max_height_female: 55,
        max_weight_male: 35,
        max_weight_female: 30,
        min_height_male: 55,
        min_height_female: 50,
        min_weight_male: 25,
        min_weight_female: 20
      };

      expect(breed.name).toBe('Labrador');
      expect(breed.good_with_children).toBe(5);
    });
  });

  describe('Signal-based state', () => {
    it('should work with signals for state management', () => {
      const breeds = signal<DogBreed[]>([]);
      const loading = signal(false);
      const error = signal<string | null>(null);

      expect(breeds()).toEqual([]);
      expect(loading()).toBe(false);
      expect(error()).toBeNull();

      loading.set(true);
      expect(loading()).toBe(true);

      const newBreed: DogBreed = { name: 'Husky', image_link: '', good_with_children: 4, good_with_other_dogs: 3, shedding: 4, grooming: 2, drooling: 1, coat_length: 3, good_with_strangers: 4, playfulness: 4, protectiveness: 3, trainability: 4, energy: 5, barking: 3, min_life_expectancy: 12, max_life_expectancy: 14, max_height_male: 60, max_height_female: 56, max_weight_male: 30, max_weight_female: 25, min_height_male: 55, min_height_female: 51, min_weight_male: 25, min_weight_female: 20 };
      breeds.set([newBreed]);
      expect(breeds().length).toBe(1);
      expect(breeds()[0].name).toBe('Husky');
    });

    it('should work with computed signals', () => {
      const count = signal(0);
      const doubled = computed(() => count() * 2);

      expect(doubled()).toBe(0);
      count.set(5);
      expect(doubled()).toBe(10);
    });
  });
});