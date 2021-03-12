/* global require, PluginHost, App, Plugins, Headlines */

require(['dojo/_base/kernel', 'dojo/ready'], function  (dojo, ready) {
	ready(function() {
		Plugins.Grid_Masonry = {
			rows: [],
			timeouts: [],
			resize_observer: new ResizeObserver((entries) => {
				entries.forEach((entry) => Plugins.Grid_Masonry.fit_row(entry.target));
			}),
			mutation_observer: new MutationObserver((mutations) => {
				mutations.forEach((mutation) => {
					if (mutation.type == "attributes" && mutation.attributeName == "class")
						Plugins.Grid_Masonry.fit_row(mutation.target)
				})
			}),
			intersection_observer: new IntersectionObserver(
				(entries, observer) => {
					entries.forEach((entry) => {
						if (entry.isIntersecting) Plugins.Grid_Masonry.fit_row(entry.target)}
					);
				},
				{threshold: [0, 0.5, 1], root: document.querySelector("#headlines-frame")}
			),
			get_columns: function() {
				return window.getComputedStyle(App.byId('headlines-frame')).gridTemplateColumns.split(' ').length;
			},
			fit_all: function() {
				const num_columns = this.get_columns();

				if (num_columns < 2)
					return;

				this.rows.forEach((row) => {
					if (Headlines.isChildVisible(row)) {
						console.log('fr', row);
						this.fit_row(row);
					}
				});
			},
			fit_row: function(row) {
				if (this.timeouts[row.id])
					window.clearTimeout(this.timeouts[row.id]);

				this.timeouts[row.id] = window.setTimeout(() => { this._fit_row(row) }, 500);
			},
			_fit_row: function(row) {
				const num_columns = this.get_columns();

				if (num_columns < 2 || !Headlines.isChildVisible(row))
					return;

				const row_idx = this.rows.indexOf(row);

				if (row_idx != -1) {

					const next = this.rows[row_idx + num_columns];

					if (window.getComputedStyle(row).gridColumn != "auto / auto") {
						row.style.marginTop = '0px';

						if (next) {
							next.style.marginTop = '0px';
						}

						return;
					}

					if (next) {
						if (window.getComputedStyle(next).gridColumn == "auto / auto") {
							const delta_height = row.offsetHeight - row.querySelector('.content').offsetHeight - row.querySelector('.header').offsetHeight;

							console.log('grid_masonry', row.id, next.id, delta_height);

							next.style.marginTop = `-${delta_height}px`;
						} else {
							next.style.marginTop = '0px';
						}
					}
				}
			},
			init: function() {
				if (!App.isCombinedMode() || !App.getInitParam("cdm_expanded") || !App.getInitParam("cdm_enable_grid"))
					return;

				this.rows = [...App.findAll("div[id*=RROW]")];

				this.rows.forEach((row) => {
					this.resize_observer.observe(row);
					this.intersection_observer.observe(row);

					// expand-shrink button
					this.mutation_observer.observe(row, {attributes: true});
				})
			}
		}

		/*PluginHost.register(PluginHost.HOOK_HEADLINES_SCROLL_HANDLER, function() {
			Plugins.Grid_Masonry.fit_all();
			return true;
		});*/

		PluginHost.register(PluginHost.HOOK_HEADLINES_RENDERED, function() {
			Plugins.Grid_Masonry.init();
			return true;
		});
	});
});
