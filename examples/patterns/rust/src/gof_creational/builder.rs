//! Builder · une requête HTTP : une URL obligatoire, puis des options.
//! En Rust, pas de surcharge ni de paramètres par défaut : le Builder est un idiome courant
//! (`reqwest::RequestBuilder`, `std::process::Command`).

use std::collections::BTreeMap;

// #region builder
#[derive(Debug, PartialEq)]
pub struct HttpRequest {
    pub url: String,
    pub method: &'static str,
    pub headers: BTreeMap<String, String>,
    pub body: Option<String>,
    pub timeout_ms: u32,
}

pub struct RequestBuilder {
    url: String,
    method: &'static str,
    headers: BTreeMap<String, String>,
    body: Option<String>,
    timeout_ms: u32,
}

impl RequestBuilder {
    pub fn new(url: &str) -> Self {
        Self {
            url: url.into(),
            method: "GET",
            headers: BTreeMap::new(),
            body: None,
            timeout_ms: 30_000,
        }
    }

    pub fn post(mut self, body: &str) -> Self {
        self.method = "POST";
        self.body = Some(body.into());
        self
    }

    pub fn header(mut self, name: &str, value: &str) -> Self {
        self.headers.insert(name.to_lowercase(), value.into()); // ils s'accumulent
        self
    }

    pub fn timeout(mut self, ms: u32) -> Self {
        self.timeout_ms = ms;
        self
    }

    /// Consomme le builder : il ne peut pas resservir par erreur.
    pub fn build(self) -> Result<HttpRequest, String> {
        if !(self.url.starts_with("http://") || self.url.starts_with("https://")) {
            return Err(format!("URL invalide : {}", self.url));
        }
        if self.timeout_ms == 0 {
            return Err("délai invalide".into());
        }
        Ok(HttpRequest {
            url: self.url,
            method: self.method,
            headers: self.headers,
            body: self.body,
            timeout_ms: self.timeout_ms,
        })
    }
}
// #endregion builder

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn valeurs_nommees_en_tetes_accumules_valeurs_par_defaut() {
        let req = RequestBuilder::new("https://api.example.com/orders")
            .header("Authorization", "Bearer t0k3n")
            .header("Accept", "application/json")
            .post("{\"id\":\"o-1\"}")
            .timeout(5_000)
            .build()
            .unwrap();
        assert_eq!(req.method, "POST");
        assert_eq!(req.headers.len(), 2);
        assert_eq!(
            RequestBuilder::new("https://example.com")
                .build()
                .unwrap()
                .method,
            "GET"
        );
    }

    #[test]
    fn build_refuse_une_requete_invalide() {
        assert!(RequestBuilder::new("example.com").build().is_err());
        assert_eq!(
            RequestBuilder::new("https://example.com")
                .timeout(0)
                .build(),
            Err("délai invalide".into())
        );
    }
}
