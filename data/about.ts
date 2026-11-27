import {media} from "./media";
export const aboutDefaults={
  title:"Un lugar para encontrarnos. Una red para crecer.",
  introduction:"Somos Fundación Mujeres Emprendedoras, una comunidad de Santa Fe que acompaña y visibiliza a mujeres y sus emprendimientos.",
  intro_title:"Una comunidad de emprendedoras en Santa Fe.",
  intro_lead:"Buscamos crear espacios de formación, encuentro y colaboración para las mujeres emprendedoras de Santa Fe.",
  intro_body:"Cada emprendimiento tiene una historia propia. En FME queremos que esas historias tengan un lugar donde darse a conocer, conectar con otras experiencias y encontrar oportunidades.",
  intro_image:media.introduction,intro_alt:"Las mujeres que hacen FME",
  history_visible:false,history_intro:"La historia institucional está en preparación. Los hitos y las fechas se incorporarán con información confirmada por la Fundación.",
  history:["El inicio","Los primeros encuentros","El crecimiento de la comunidad","Los proyectos compartidos","FME hoy"].map(title=>({title,date:"",description:"",active:false})),
  team_title:"Nuestro equipo",team_intro:"",
  headquarters_visible:true,headquarters_name:"Nuestra sede",address:"",locality:"",province:"",hours:"",email:"",whatsapp:"",additional:"",map_visible:false,map_url:"",headquarters_image:"",imageFrames:{},
};
