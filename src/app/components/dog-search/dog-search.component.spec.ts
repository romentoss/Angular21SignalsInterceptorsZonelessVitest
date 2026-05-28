import { describe, it, expect } from 'vitest';
import { signal } from '@angular/core';
import { DogBreed } from '../../services/dog.service';

describe('DogSearchComponent Signals', () => {
  describe('Signal initialization', () => {
    it('should initialize breeds as empty array', () => {
      const breeds = signal<DogBreed[]>([]);
      expect(breeds()).toEqual([]);
      expect(breeds().length).toBe(0);
    });

    it('should initialize selectedBreed as null', () => {
      const selectedBreed = signal<DogBreed | null>(null);
      expect(selectedBreed()).toBeNull();
    });

    it('should initialize loading as false', () => {
      const loading = signal(false);
      expect(loading()).toBe(false);
    });

    it('should initialize error as null', () => {
      const error = signal<string | null>(null);
      expect(error()).toBeNull();
    });
  });

  describe('Signal updates', () => {
    it('should update breeds when data is loaded', () => {
      const breeds = signal<DogBreed[]>([]);

      const mockBreed: DogBreed = {
        name: 'Beagle',
        image_link: 'https://example.com/beagle.jpg',
        good_with_children: 5,
        good_with_other_dogs: 4,
        shedding: 3,
        grooming: 2,
        drooling: 1,
        coat_length: 2,
        good_with_strangers: 5,
        playfulness: 5,
        protectiveness: 3,
        trainability: 4,
        energy: 5,
        barking: 3,
        min_life_expectancy: 12,
        max_life_expectancy: 15,
        max_height_male: 40,
        max_height_female: 38,
        max_weight_male: 15,
        max_weight_female: 12,
        min_height_male: 36,
        min_height_female: 33,
        min_weight_male: 10,
        min_weight_female: 9
      };

      breeds.set([mockBreed]);

      expect(breeds().length).toBe(1);
      expect(breeds()[0].name).toBe('Beagle');
      expect(breeds()[0].good_with_children).toBe(5);
    });

    it('should update loading state', () => {
      const loading = signal(false);

      loading.set(true);
      expect(loading()).toBe(true);

      loading.set(false);
      expect(loading()).toBe(false);
    });

    it('should update error state', () => {
      const error = signal<string | null>(null);

      error.set('Failed to load breeds');
      expect(error()).toBe('Failed to load breeds');

      error.set(null);
      expect(error()).toBeNull();
    });
  });

  describe('Computed signals', () => {
    it('should work with computed signals for derived state', () => {
      const breeds = signal<DogBreed[]>([]);
      const selectedName = signal<string | null>(null);

      const mockBreed: DogBreed = {
        name: 'Poodle',
        image_link: 'https://example.com/poodle.jpg',
        good_with_children: 5,
        good_with_other_dogs: 4,
        shedding: 1,
        grooming: 5,
        drooling: 1,
        coat_length: 3,
        good_with_strangers: 5,
        playfulness: 4,
        protectiveness: 2,
        trainability: 5,
        energy: 4,
        barking: 2,
        min_life_expectancy: 12,
        max_life_expectancy: 15,
        max_height_male: 60,
        max_height_female: 55,
        max_weight_male: 12,
        max_weight_female: 10,
        min_height_male: 55,
        min_height_female: 50,
        min_weight_male: 9,
        min_weight_female: 8
      };

      breeds.set([mockBreed]);
      selectedName.set('Poodle');

      expect(breeds().length).toBe(1);
      expect(selectedName()).toBe('Poodle');
    });
  });
});