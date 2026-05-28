import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DogService, DogBreed } from '../../services/dog.service';

/**
 * =====================================================
 * SENALES (Signals) + ZONELESS
 * =====================================================
 * Este proyecto usa ZONELESS (sin Zone.js) + Signals.
 *
 * Zoneless = Angular 21 detecta cambios SIN Zone.js
 * Signals = Estado reactivo que Angular detecta
 *
 * VENTAJAS:
 * 1. Bundle mas pequeno (~15KB menos)
 * 2. Deteccion de cambios optima (solo lo que cambia)
 * 3. Sin monkey-patching de async operations
 * 4. Mas control sobre cuando ocurren los cambios
 *
 * SINTAXIS Signals:
 * - signal(valorInicial)  --> Crear
 * - senal()              --> Leer (como funcion)
 * - senal.set(nuevoValor) --> Modificar
 * - senal.update(fn)     --> Modificar con transformacion
 * =====================================================
 */

@Component({
  selector: 'app-dog-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="search-container">
      <h2>Buscador de Razas de Perros</h2>

      <!-- CAJA 1: Explicacion de Signals + Zoneless -->
      <div class="info-box signals">
        <h4>1. Signals + Zoneless (Sin Zone.js)</h4>
        <p>
          Este componente usa <code>signal()</code> para manejar estado reactivo. Estamos usando
          <strong>zoneless</strong> (sin Zone.js) porque es mas eficiente con signals. Mira el
          codigo fuente para ver la configuracion.
        </p>

        <p><strong>Por que Signals + Zoneless es mejor que el paradigma antiguo?</strong></p>
        <ul class="reason-list">
          <li>
            <strong>Sin Zone.js:</strong> No hay monkey-patching de setTimeout, Promises, eventos
            DOM
          </li>
          <li><strong>Cambio de deteccion optimo:</strong> Angular solo actualiza lo que cambia</li>
          <li><strong>Mas rapido:</strong> Bundle mas pequeno (~15KB menos)</li>
          <li><strong>Predictible:</strong> Cambios solo cuando TU los marcas</li>
          <li><strong>Debug facile:</strong> Sabes exactamente que causo el cambio</li>
        </ul>

        <div class="code-example">
          <code>
            <span class="comment">// ANTES (con Zone.js y ngOnChanges)</span><br />
            ngOnChanges(changes) &#123; <span class="comment">// Se ejecuta en CADA cambio</span
            ><br />
            &nbsp;&nbsp;if (changes['data']) &#123;<br />
            &nbsp;&nbsp;&nbsp;&nbsp;this.processData();
            <span class="comment">// Re-ejecucion innecesaria</span><br />
            &nbsp;&nbsp;&#125;<br />
            &#125;<br /><br />
            <span class="comment">// AHORA (Signals + Zoneless)</span><br />
            data = signal([]);<br />
            <span class="comment">// Solo se actualiza si TU lo marcas explicitamente</span><br />
            data.set(newData);
            <span class="comment">// Angular detecta y actualiza SOLO lo necesario</span>
          </code>
        </div>

        <p><strong>Comparacion:</strong></p>
        <div class="comparison-table">
          <div class="comparison-row header">
            <span>Aspecto</span>
            <span>Antiguo (Zone.js)</span>
            <span>Nuevo (Signals + Zoneless)</span>
          </div>
          <div class="comparison-row">
            <span>Bundle size</span>
            <span class="old">~40KB extra</span>
            <span class="new">~25KB</span>
          </div>
          <div class="comparison-row">
            <span>Deteccion</span>
            <span class="old">Global (todo el componente)</span>
            <span class="new">Local (solo lo que cambia)</span>
          </div>
          <div class="comparison-row">
            <span>Control</span>
            <span class="old">Zone.js automatico</span>
            <span class="new">Tu marcas cuando cambia</span>
          </div>
        </div>

        <p class="current-state">
          Estado actual: <strong>loading = {{ loading() ? 'true' : 'false' }}</strong>
        </p>
      </div>

      <!-- CAJA 2: Explicacion de Interceptor -->
      <div class="info-box interceptor">
        <h4>2. HttpInterceptor (Interceptors)</h4>
        <p>
          El <code>apiNinjaInterceptor</code> intercepta TODAS las peticiones HTTP y añade
          automaticamente la API key. Mira el archivo:
          <code>src/app/interceptors/api-ninja.interceptor.ts</code>
        </p>

        <p><strong>Por que interceptar peticiones HTTP?</strong></p>
        <ul class="reason-list">
          <li><strong>Autenticacion:</strong> Anyadir tokens/API keys sin repetir codigo</li>
          <li><strong>Centralizar:</strong> Un solo lugar para cambiar la configuracion</li>
          <li><strong>Reintentos:</strong> Reintentar peticiones fallidas automaticamente</li>
          <li><strong>Logging:</strong> Registrar todas las peticiones para debug</li>
          <li><strong>Transformar:</strong> Modificar peticiones o respuestas</li>
        </ul>

        <p><strong>El problema sin interceptor:</strong></p>
        <div class="code-example dark">
          <code>
            <span class="comment">// En cada llamada tendrias que escribir esto...</span><br />
            this.http.get(url, &#123;<br />
            &nbsp;&nbsp;headers: &#123; 'X-Api-Key': 'mi-super-key' &#125;<br />
            &#125;)<br /><br />
            <span class="comment">// Y si cambias la key, buscar y reemplazar en 50 sitios</span>
          </code>
        </div>

        <p><strong>La solucion con interceptor:</strong></p>
        <div class="code-example dark">
          <code>
            <span class="comment">// Solo haces esto...</span><br />
            this.http.get(url)<br /><br />
            <span class="comment"
              >// Y el interceptor se encarga de anyadir la key automaticamente</span
            >
          </code>
        </div>

        <p class="flow-diagram">
          HttpClient.get() --> [Interceptor] --> [clone + X-Api-Key] --> API
        </p>
      </div>

      <!-- Selector de raza -->
      <form [formGroup]="searchForm" class="search-form">
        <div class="form-group">
          <label for="breed">Raza</label>
          <select id="breed" formControlName="breed" (change)="onBreedChange()">
            <option value="">Selecciona una raza ({{ breeds().length }} disponibles)</option>
            @for (breed of breeds(); track breed.name) {
              <option [value]="breed.name">{{ breed.name }}</option>
            }
          </select>
        </div>
      </form>

      @if (loading()) {
        <div class="loading">
          <div class="spinner"></div>
          <p>Cargando...</p>
        </div>
      }

      @if (error()) {
        <div class="error-message">{{ error() }}</div>
      }

      @if (selectedBreed()) {
        <div class="breed-detail">
          <div class="breed-header">
            <div class="breed-image-container">
              <img
                [src]="selectedBreed()!.image_link"
                [alt]="selectedBreed()!.name"
                class="breed-image"
              />
            </div>
            <div class="breed-title">
              <h3>{{ selectedBreed()!.name }}</h3>
              <p class="life-expectancy">
                Esperanza de vida: {{ selectedBreed()!.min_life_expectancy }}-{{
                  selectedBreed()!.max_life_expectancy
                }}
                anos
              </p>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-item" [class.high]="selectedBreed()!.good_with_children >= 4">
              <div class="stat-bar">
                <div
                  class="stat-fill"
                  [style.width.%]="selectedBreed()!.good_with_children * 20"
                ></div>
              </div>
              <span class="stat-label">Ninos</span>
              <span class="stat-value">{{ selectedBreed()!.good_with_children }}/5</span>
            </div>

            <div class="stat-item" [class.high]="selectedBreed()!.good_with_other_dogs >= 4">
              <div class="stat-bar">
                <div
                  class="stat-fill"
                  [style.width.%]="selectedBreed()!.good_with_other_dogs * 20"
                ></div>
              </div>
              <span class="stat-label">Otros perros</span>
              <span class="stat-value">{{ selectedBreed()!.good_with_other_dogs }}/5</span>
            </div>

            <div class="stat-item" [class.high]="selectedBreed()!.good_with_strangers >= 4">
              <div class="stat-bar">
                <div
                  class="stat-fill"
                  [style.width.%]="selectedBreed()!.good_with_strangers * 20"
                ></div>
              </div>
              <span class="stat-label">Extranos</span>
              <span class="stat-value">{{ selectedBreed()!.good_with_strangers }}/5</span>
            </div>

            <div class="stat-item" [class.high]="selectedBreed()!.trainability >= 4">
              <div class="stat-bar">
                <div class="stat-fill" [style.width.%]="selectedBreed()!.trainability * 20"></div>
              </div>
              <span class="stat-label">Adiestrabilidad</span>
              <span class="stat-value">{{ selectedBreed()!.trainability }}/5</span>
            </div>

            <div class="stat-item" [class.high]="selectedBreed()!.energy >= 4">
              <div class="stat-bar">
                <div class="stat-fill" [style.width.%]="selectedBreed()!.energy * 20"></div>
              </div>
              <span class="stat-label">Energia</span>
              <span class="stat-value">{{ selectedBreed()!.energy }}/5</span>
            </div>

            <div class="stat-item" [class.high]="selectedBreed()!.barking <= 2">
              <div class="stat-bar">
                <div class="stat-fill" [style.width.%]="selectedBreed()!.barking * 20"></div>
              </div>
              <span class="stat-label">Ladridos</span>
              <span class="stat-value">{{ selectedBreed()!.barking }}/5</span>
            </div>
          </div>

          <div class="physical-info">
            <h4>Caracteristicas fisicas</h4>
            <div class="physical-grid">
              <div class="physical-item">
                <span class="physical-label">Peso macho</span>
                <span class="physical-value"
                  >{{ selectedBreed()!.min_weight_male }}-{{
                    selectedBreed()!.max_weight_male
                  }}
                  kg</span
                >
              </div>
              <div class="physical-item">
                <span class="physical-label">Peso hembra</span>
                <span class="physical-value"
                  >{{ selectedBreed()!.min_weight_female }}-{{
                    selectedBreed()!.max_weight_female
                  }}
                  kg</span
                >
              </div>
              <div class="physical-item">
                <span class="physical-label">Altura macho</span>
                <span class="physical-value"
                  >{{ selectedBreed()!.min_height_male }}-{{
                    selectedBreed()!.max_height_male
                  }}
                  cm</span
                >
              </div>
              <div class="physical-item">
                <span class="physical-label">Altura hembra</span>
                <span class="physical-value"
                  >{{ selectedBreed()!.min_height_female }}-{{
                    selectedBreed()!.max_height_female
                  }}
                  cm</span
                >
              </div>
            </div>
          </div>
        </div>
      }

      <!-- CAJA 3: Codigo del componente -->
      <div class="info-box code-section">
        <h4>3. Codigo del Componente</h4>
        <pre class="code-block">
// ===== ZONELESS + SIGNALS =====
<span class="comment">// Configurado en app.config.ts con:</span>
<span class="comment">// provideZonelessChangeDetection()</span>

<span class="comment">// Signals: estado reactivo sin Zone.js</span>
breeds = signal&lt;DogBreed[]&gt;([]);        <span class="comment">// Lista de razas</span>
selectedBreed = signal&lt;DogBreed | null&gt;(null);  <span class="comment">// Raza seleccionada</span>
loading = signal(false);                <span class="comment">// Estado de carga</span>
error = signal&lt;string | null&gt;(null);    <span class="comment">// Mensaje de error</span>

<span class="comment">// ===== FORMULARIO REACTIVO =====</span>
searchForm = this.fb.group(&#123;
  breed: ['', Validators.required]     <span class="comment">// Campo obligatorio</span>
&#125;);

<span class="comment">// ===== CALLBACK =====</span>
onBreedChange() &#123;
  const breed = this.searchForm.get('breed')?.value;
  if (!breed) return;

  <span class="comment">// Modificamos el signal - Angular detecta el cambio AUTOMATICAMENTE</span>
  this.loading.set(true);

  <span class="comment">// El interceptor añade la API key automaticamente</span>
  this.dogService.getBreedByName(breed).subscribe(&#123;
    next: (b) => &#123;
      this.selectedBreed.set(b[0] || null);
      this.loading.set(false);
    &#125;,
    error: (e) => &#123;
      this.error.set('Error: ' + e.message);
      this.loading.set(false);
    &#125;
  &#125;);
&#125;
        </pre>
      </div>
    </div>
  `,
  styles: [
    `
      .search-container {
        max-width: 900px;
        margin: 0 auto;
        padding: 2rem;
      }

      h2 {
        margin-bottom: 1.5rem;
        color: #333;
      }
      h3 {
        color: #007bff;
        margin: 0;
        font-size: 1.5rem;
      }
      h4 {
        color: #333;
        margin: 0 0 0.75rem 0;
        font-size: 1rem;
      }

      .info-box {
        border-radius: 12px;
        padding: 1.25rem;
        margin-bottom: 1.5rem;
        font-size: 0.9rem;
      }
      .info-box.signals {
        background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
        border: 1px solid #2196f3;
      }
      .info-box.interceptor {
        background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
        border: 1px solid #9c27b0;
      }
      .info-box.code-section {
        background: #1e1e1e;
        border: 1px solid #333;
        color: #d4d4d4;
      }
      .info-box h4 {
        margin-bottom: 0.5rem;
      }
      .signals h4 {
        color: #1976d2;
      }
      .interceptor h4 {
        color: #7b1fa2;
      }
      .code-section h4 {
        color: #4fc3f7;
      }

      .info-box p {
        margin: 0 0 0.5rem 0;
        line-height: 1.5;
      }
      .info-box code {
        background: rgba(0, 0, 0, 0.1);
        padding: 0.15rem 0.4rem;
        border-radius: 4px;
        font-size: 0.85em;
      }
      .code-section code {
        background: rgba(0, 0, 0, 0.3);
        padding: 0;
        font-size: 0.85em;
      }

      .reason-list {
        margin: 0.5rem 0;
        padding-left: 1.5rem;
      }
      .reason-list li {
        margin-bottom: 0.25rem;
        line-height: 1.4;
      }

      .code-example {
        background: rgba(0, 0, 0, 0.1);
        border-radius: 8px;
        padding: 0.75rem;
        margin: 0.5rem 0;
        overflow-x: auto;
      }
      .code-example.dark {
        background: #2d2d2d;
        color: #ce9178;
      }
      .code-example .comment {
        color: #6a9955;
      }

      .current-state {
        font-size: 0.85rem;
        color: #1565c0;
        margin-top: 0.5rem;
      }
      .current-state strong {
        color: #0d47a1;
      }

      .flow-diagram {
        font-family: monospace;
        color: #7b1fa2;
        background: rgba(123, 31, 162, 0.1);
        padding: 0.5rem;
        border-radius: 4px;
        display: inline-block;
      }

      .comparison-table {
        background: #fff;
        border-radius: 8px;
        overflow: hidden;
        margin: 0.5rem 0;
      }
      .comparison-row {
        display: grid;
        grid-template-columns: 1fr 1.2fr 1.2fr;
        padding: 0.5rem;
        border-bottom: 1px solid #eee;
      }
      .comparison-row.header {
        background: #e3f2fd;
        font-weight: 600;
      }
      .comparison-row:last-child {
        border-bottom: none;
      }
      .comparison-row .old {
        color: #c00;
      }
      .comparison-row .new {
        color: #2e7d32;
        font-weight: 600;
      }

      .search-form {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
      }
      .form-group {
        flex: 1;
      }
      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
      }
      select {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 8px;
        font-size: 1rem;
      }

      .loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 2rem;
      }
      .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #007bff;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .error-message {
        padding: 1rem;
        background: #fee;
        border: 1px solid #f00;
        border-radius: 8px;
        color: #c00;
        margin-bottom: 1rem;
      }

      .breed-detail {
        background: #fafafa;
        border: 1px solid #ddd;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 2rem;
      }
      .breed-header {
        display: flex;
        gap: 1.5rem;
        margin-bottom: 1.5rem;
      }
      .breed-image-container {
        width: 200px;
        height: 200px;
        flex-shrink: 0;
        border-radius: 12px;
        overflow: hidden;
        background: #eee;
      }
      .breed-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .breed-title {
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .life-expectancy {
        color: #666;
        margin: 0.5rem 0 0 0;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin-bottom: 1.5rem;
      }
      .stat-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .stat-bar {
        height: 8px;
        background: #e0e0e0;
        border-radius: 4px;
        overflow: hidden;
      }
      .stat-fill {
        height: 100%;
        background: #007bff;
        border-radius: 4px;
        transition: width 0.3s ease;
      }
      .stat-item.high .stat-fill {
        background: #4caf50;
      }
      .stat-label {
        font-size: 0.8rem;
        color: #666;
      }
      .stat-value {
        font-size: 0.9rem;
        font-weight: 600;
      }

      .physical-info h4 {
        margin-bottom: 1rem;
      }
      .physical-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }
      .physical-item {
        display: flex;
        flex-direction: column;
        padding: 0.75rem;
        background: #fff;
        border-radius: 8px;
      }
      .physical-label {
        font-size: 0.8rem;
        color: #666;
      }
      .physical-value {
        font-size: 1rem;
        font-weight: 600;
        color: #333;
      }

      .code-block {
        background: #1e1e1e;
        border-radius: 8px;
        padding: 1rem;
        overflow-x: auto;
        font-size: 0.8rem;
        line-height: 1.6;
        margin: 0;
        color: #d4d4d4;
      }
      .code-block .comment {
        color: #6a9955;
      }
    `,
  ],
})
export class DogSearchComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dogService = inject(DogService);

  // ===============================================
  // SENALES + ZONELESS
  // Sin Zone.js, Angular detecta cambios via Signals
  // Solo se actualiza lo que cambia explicitamente
  // ===============================================
  breeds = signal<DogBreed[]>([]);
  selectedBreed = signal<DogBreed | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  // ===============================================
  // FORMULARIO REACTIVO
  // ===============================================
  searchForm = this.fb.group({
    breed: ['', Validators.required],
  });

  ngOnInit() {
    this.loadBreeds();
  }

  loadBreeds() {
    this.loading.set(true);
    this.dogService.getAllBreeds().subscribe({
      next: (b) => {
        this.breeds.set(b);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set('Error: ' + e.message);
        this.loading.set(false);
      },
    });
  }

  onBreedChange() {
    const breed = this.searchForm.get('breed')?.value;
    if (!breed) return;

    this.loading.set(true);
    this.dogService.getBreedByName(breed).subscribe({
      next: (b) => {
        this.selectedBreed.set(b[0] || null);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set('Error: ' + e.message);
        this.loading.set(false);
      },
    });
  }
}

/**
 * NOTA SOBRE ZONELESS:
 *
 * En app.config.ts usamos provideZonelessChangeDetection() en lugar del default.
 *
 * Esto significa que Angular NO usa Zone.js para detectar cambios.
 * En su lugar, usa Signals - cuando tu llamas .set() en un signal,
 * Angular sabe exactamente que necesita actualizar.
 *
 * Ventajas:
 * - Bundle mas pequeno (sin Zone.js)
 * - Mejor rendimiento en apps grandes
 * - Cambios mas predecibles y rastreables
 */
