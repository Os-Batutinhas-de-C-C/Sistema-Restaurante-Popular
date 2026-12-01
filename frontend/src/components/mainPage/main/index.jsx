"use client";

import "./style.css";
import NewsCard from "./newsCard";
import OrientacaoItem from "./orientacaoItem";
import { ORIENTACOES } from "./orientacaoItem/orientacao";
import Cardapio from "./cardapio";
import Localizacao from "./localizacao";
import FichasHoje from "./FichasHoje";
import ImpactoRestaurante from "./ImpactoRestaurante";
import OficinasPortal from "../../oficinas/OficinasPortal";

export default function Main() {
    return (
        <div id="mainContainer">
            <section id="noticias" className="boxes">
                <NewsCard />
            </section>
            <section className="boxes indicatorSection" aria-label="Informações do Restaurante Popular">
                <div id="indicadores">
                    <FichasHoje />
                    <article id="funcionamento" className="holders info-card">
                        <p className="tittle">FUNCIONAMENTO</p>
                        <p className="subText">Horários de refeições</p>
                        <p className="mainText">11h00 <span className="mainSub">às</span> 13h30</p>
                        <p className="paddingTextLight">Entrega de fichas a partir das <span className="paddingTextBlack">10h30</span>.</p>
                    </article>
                    <article id="acesso" className="holders info-card">
                        <p className="tittle">TARIFA E ACESSO</p>
                        <p className="subText">Tarifa ao cidadão</p>
                        <p className="mainText">R$ 2,00 <span className="paddingTextLight">/ refeição</span></p>
                        <p className="paddingTextLight">Tarifa social para famílias cadastradas no <span className="paddingTextBlack">CadÚnico</span>.</p>
                    </article>
                    <ImpactoRestaurante />
                </div>
            </section>

            <section id="cardapio" className="boxes">
                <Cardapio />
            </section>
            <section className="boxes">
                <div className="boxBorder" id="orientacao">
                    <div id="tittleWarning">
                        <span className="tag"><span className="dot" /> ORIENTAÇÕES AO CIDADÃO</span>
                        <span className="paddingTextLight">Toque para expandir</span>
                    </div>
                    <hr className="divider" />
                    {ORIENTACOES.map((item) => (
                        <OrientacaoItem
                            key={item.id}
                            id={item.id}
                            symbolId={item.symbolId}
                            icon={item.icon}
                            titulo={item.titulo}
                            resumo={item.resumo}
                            detalhe={item.detalhe}
                        />
                    ))}
                </div>
            </section>
            <OficinasPortal />
            <section id="localizacao" className="boxes">
                <Localizacao />
            </section>
        </div>
    );
}
