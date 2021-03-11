<?php
class Grid_Masonry extends Plugin {
	private $host;

	function about() {
		return array(null,
			"Fakes masonry layout for grid view (EXPERIMENTAL)",
			"fox");
	}

	function init($host) {
		$this->host = $host;
	}

	function get_js() {
		return file_get_contents(__DIR__ . "/init.js");
	}

	function api_version() {
		return 2;
	}

}
